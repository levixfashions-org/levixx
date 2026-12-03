import { patchSchema } from '../utils/zodPatch.js';
import { Request, Response } from 'express';
import { z } from 'zod';
import { DiscountType, OrderStatus, PaymentStatus, Prisma, Role } from '@prisma/client';
import { prisma } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';
import { productFullInclude, serializeProduct, slugify } from '../utils/serialize.js';
import { getSettings, saveSettings } from '../services/store.js';
import { notifyOrderPush, pushToAll, pushToUser } from '../services/push.js';
import { refundOrder } from '../services/refunds.js';

/** A "real" order: paid online or Cash on Delivery, not cancelled or refunded. */
const COUNTED_ORDER: Prisma.OrderWhereInput = {
  status: { in: [OrderStatus.PAID, OrderStatus.PROCESSING, OrderStatus.SHIPPED, OrderStatus.DELIVERED, OrderStatus.PENDING] },
  paymentStatus: { not: PaymentStatus.REFUNDED },
  OR: [{ paymentStatus: PaymentStatus.PAID }, { paymentMethod: 'COD' }]
};
import { formatAddress } from '../services/orders.js';

/* ----------------------------------------------------------------------------------------------
 * Dashboard
 * --------------------------------------------------------------------------------------------*/
export async function getDashboardMetrics(_req: Request, res: Response) {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [paidAgg, todayAgg, paidOrders, toFulfil, totalCustomers, totalProducts, lowStockVariants, recentOrders, subscribers] =
    await Promise.all([
      prisma.order.aggregate({ where: { paymentStatus: PaymentStatus.PAID }, _sum: { totalPaise: true } }),
      prisma.order.aggregate({
        where: { paymentStatus: PaymentStatus.PAID, paidAt: { gte: startOfToday } },
        _sum: { totalPaise: true },
        _count: true
      }),
      prisma.order.count({ where: { paymentStatus: PaymentStatus.PAID } }),
      prisma.order.count({ where: { status: { in: [OrderStatus.PAID, OrderStatus.PROCESSING] } } }),
      prisma.user.count({ where: { role: Role.CUSTOMER } }),
      prisma.product.count({ where: { isActive: true } }),
      prisma.productVariant.findMany({
        where: { stockQuantity: { lte: 5 }, product: { isActive: true } },
        orderBy: { stockQuantity: 'asc' },
        include: { product: { select: { name: true, slug: true } } },
        take: 20
      }),
      prisma.order.findMany({
        where: { paymentStatus: PaymentStatus.PAID },
        orderBy: { createdAt: 'desc' },
        take: 8,
        include: { items: true }
      }),
      prisma.subscriber.count()
    ]);

  const totalRevenuePaise = paidAgg._sum.totalPaise || 0;
  res.set('Cache-Control', 'no-store');
  res.json({
    metrics: {
      totalOrders: paidOrders,
      ordersToFulfil: toFulfil,
      totalRevenuePaise,
      totalRevenueINR: Math.round(totalRevenuePaise / 100),
      todayRevenueINR: Math.round((todayAgg._sum.totalPaise || 0) / 100),
      todayOrders: todayAgg._count,
      totalCustomers,
      totalProducts,
      lowStockAlertsCount: lowStockVariants.length,
      subscribers
    },
    lowStockVariants,
    recentOrders
  });
}

/* ----------------------------------------------------------------------------------------------
 * Orders
 * --------------------------------------------------------------------------------------------*/
export async function getAllOrders(req: Request, res: Response) {
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const includeUnpaid = req.query.includeUnpaid === 'true';
  const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
  const take = Math.min(200, Math.max(1, parseInt(String(req.query.limit || '100'), 10) || 100));

  const where: Prisma.OrderWhereInput = {};
  if (status && status !== 'ALL' && (Object.values(OrderStatus) as string[]).includes(status)) {
    where.status = status as OrderStatus;
  } else if (!includeUnpaid) {
    // Hide abandoned checkouts (payment never completed) unless asked for.
    where.NOT = { status: OrderStatus.PENDING, paymentStatus: { not: PaymentStatus.PAID } };
  }
  if (search) {
    where.OR = [
      { orderNumber: { contains: search } },
      { customerName: { contains: search } },
      { customerEmail: { contains: search } },
      { customerPhone: { contains: search } },
      { instagram: { contains: search.replace(/^@/, '').toLowerCase() } }
    ];
  }

  const [total, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * take,
      take,
      include: { items: true, payment: { select: { razorpayPaymentId: true, status: true } } }
    })
  ]);

  // How many real orders each Instagram ID on this page has placed in total.
  const handles = [...new Set(orders.map((o) => o.instagram).filter(Boolean))] as string[];
  const igCounts = new Map<string, number>();
  if (handles.length) {
    const rows = await prisma.order.groupBy({ by: ['instagram'], where: { instagram: { in: handles }, ...COUNTED_ORDER }, _count: { _all: true } });
    rows.forEach((r) => r.instagram && igCounts.set(r.instagram, r._count._all));
  }

  res.set('Cache-Control', 'no-store');
  res.json({
    orders: orders.map(({ accessKey, ...o }) => ({
      ...o,
      instagramOrderCount: o.instagram ? igCounts.get(o.instagram) || 0 : 0,
      shippingAddress: formatAddress(o.shippingAddressSnapshot)
    })),
    pagination: { page, limit: take, total, totalPages: Math.ceil(total / take) }
  });
}

const updateOrderSchema = z.object({
  status: z.nativeEnum(OrderStatus).optional(),
  courier: z.string().trim().max(100).optional(),
  trackingNumber: z.string().trim().max(100).optional(),
  adminNotes: z.string().max(5000).optional(),
  markCodPaid: z.boolean().optional()
});

export async function updateOrder(req: Request, res: Response) {
  const data = updateOrderSchema.parse(req.body);
  const order = await prisma.order.findUnique({ where: { id: req.params.id }, include: { items: true } });
  if (!order) throw new AppError('Order not found', 404);

  if (data.status && data.status !== OrderStatus.CANCELLED && order.refundStatus && order.refundStatus !== 'FAILED') {
    throw new AppError('This order has been refunded, so it must stay Cancelled.', 400);
  }
  if (data.status && data.status !== OrderStatus.CANCELLED && data.status !== OrderStatus.PENDING) {
    if (order.paymentStatus !== PaymentStatus.PAID && order.paymentMethod !== 'COD') {
      throw new AppError('This order has not been paid yet, so it cannot be moved to fulfilment', 400);
    }
  }
  if (data.markCodPaid) {
    if (order.paymentMethod !== 'COD') throw new AppError('Only Cash on Delivery orders can be marked as paid here', 400);
    if (order.status === OrderStatus.CANCELLED) throw new AppError('This order is cancelled', 400);
  }

  const updated = await prisma.$transaction(async (tx) => {
    // Return stock to inventory if a paid order is cancelled.
    if (data.status === OrderStatus.CANCELLED && order.status !== OrderStatus.CANCELLED && order.stockDeducted) {
      for (const item of order.items) {
        if (item.variantId) {
          await tx.productVariant.updateMany({
            where: { id: item.variantId },
            data: { stockQuantity: { increment: item.quantity } }
          });
        }
      }
    }
    return tx.order.update({
      where: { id: order.id },
      data: {
        ...(data.status ? { status: data.status } : {}),
        ...(data.status === OrderStatus.DELIVERED && order.status !== OrderStatus.DELIVERED ? { deliveredAt: new Date() } : {}),
        ...(data.status === OrderStatus.CANCELLED && order.stockDeducted ? { stockDeducted: false } : {}),
        ...(data.courier !== undefined ? { courier: data.courier || null } : {}),
        ...(data.trackingNumber !== undefined ? { trackingNumber: data.trackingNumber || null } : {}),
        ...(data.adminNotes !== undefined ? { adminNotes: data.adminNotes || null } : {}),
        ...(data.markCodPaid && order.paymentStatus !== PaymentStatus.PAID ? { paymentStatus: PaymentStatus.PAID, paidAt: new Date() } : {})
      },
      include: { items: true }
    });
  });

  // Push the customer (if they allowed notifications) when the order moves forward.
  if (data.status && data.status !== order.status) {
    if (data.status === OrderStatus.SHIPPED) notifyOrderPush(order.id, 'shipped');
    else if (data.status === OrderStatus.DELIVERED) notifyOrderPush(order.id, 'delivered');
  }

  const { accessKey, ...o } = updated;
  res.json({ order: { ...o, shippingAddress: formatAddress(o.shippingAddressSnapshot) } });
}

export async function deleteOrder(req: Request, res: Response) {
  const order = await prisma.order.findUnique({ where: { id: req.params.id }, include: { items: true } });
  if (!order) throw new AppError('Order not found', 404);
  // Paid orders are real records — only allow deleting one when the owner confirms it was a TEST order
  // (paid with Razorpay test keys / fake money).
  const testConfirmed = req.query.test === '1';
  if (order.paymentStatus === PaymentStatus.PAID && !testConfirmed) {
    throw new AppError('Paid orders are kept for your records. If this was a TEST order, confirm it as a test order to delete it.', 400);
  }
  const shipped = ['SHIPPED', 'DELIVERED'].includes(String(order.status));
  await prisma.$transaction(async (tx) => {
    // Put the stock back if this order had taken it (paid orders and COD orders), unless it already shipped.
    if (order.stockDeducted && !shipped) {
      for (const it of order.items) {
        if (it.variantId) {
          await tx.productVariant.updateMany({ where: { id: it.variantId }, data: { stockQuantity: { increment: it.quantity } } });
        }
      }
    }
    await tx.order.delete({ where: { id: order.id } });
  });
  res.json({ success: true, stockRestored: Boolean(order.stockDeducted && !shipped) });
}

/* ----------------------------------------------------------------------------------------------
 * Products
 * --------------------------------------------------------------------------------------------*/
/** An image is either an uploaded file (/media/…) or a full https:// link (e.g. Hostinger). */
const imageUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((v) => /^https?:\/\//i.test(v) || /^\/media\/[0-9a-f-]{36}\.[a-z]+(#lx=[\d.,]+)?$/i.test(v), 'Each image must be uploaded or be a full https:// link');

const imageSchema = z.object({
  url: imageUrl,
  altText: z.string().max(200).optional().nullable(),
  color: z.string().trim().max(40).optional().nullable(),
  gender: z.enum(['MEN', 'WOMEN', 'BOTH']).optional().nullable(),
  isCover: z.boolean().optional(),
  sortOrder: z.number().int().optional()
});

const variantSchema = z.object({
  size: z.string().trim().min(1).max(10),
  color: z.string().trim().max(40).optional().nullable(),
  colorHex: z
    .string()
    .trim()
    .regex(/^#[0-9a-f]{6}$/i, 'Colour code must look like #1A2B3C')
    .optional()
    .nullable()
    .or(z.literal('')),
  stockQuantity: z.number().int().min(0).max(100000),
  priceDelta: z.number().int().default(0)
});

const productSchema = z.object({
  name: z.string().trim().min(2).max(190),
  slug: z.string().trim().max(120).optional(),
  description: z.string().trim().min(5, 'Description must be at least 5 characters').max(20000),
  details: z.string().max(20000).optional().nullable(),
  fabricCare: z.string().max(20000).optional().nullable(),
  fitGuide: z.string().max(20000).optional().nullable(),
  basePrice: z.number().int().positive('Price must be more than 0'),
  comparePrice: z.number().int().positive().optional().nullable(),
  categoryId: z.string().max(120).optional().nullable(),
  categoryName: z.string().max(120).optional().nullable(),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  colorGroup: z.string().trim().max(30).optional().nullable().transform((v) => (v ? v.toUpperCase() : null)),
  gender: z.enum(['MEN', 'WOMEN', 'UNISEX']).default('UNISEX'),
  collectionIds: z.array(z.string().max(64)).max(50).optional(),
  images: z.array(imageSchema).min(1, 'Add at least one product image').max(60),
  variants: z.array(variantSchema).min(1, 'Add at least one size').max(200)
});

async function resolveCategoryId(categoryId?: string | null, categoryName?: string | null): Promise<string | null> {
  if (categoryId) {
    const found = await prisma.category.findFirst({ where: { OR: [{ id: categoryId }, { slug: categoryId }] } });
    if (found) return found.id;
  }
  if (categoryName && categoryName.trim()) {
    const slug = slugify(categoryName);
    const cat = await prisma.category.upsert({
      where: { slug },
      update: {},
      create: { name: categoryName.trim(), slug }
    });
    return cat.id;
  }
  return null;
}

function normaliseImages(images: z.infer<typeof imageSchema>[], productGender?: string) {
  return images.map((img, idx) => ({
    url: img.url,
    altText: img.altText || null,
    color: img.color?.trim() || null,
    // Photo tags only matter for tees sold to both men & women; a Men-only or Women-only product's photos follow the product.
    gender: productGender === 'MEN' || productGender === 'WOMEN' ? productGender : img.gender || null,
    sortOrder: idx,
    isCover: idx === 0
  }));
}

const variantKey = (color: string | null | undefined, size: string) => `${(color || '').trim().toLowerCase()}|${size.trim().toUpperCase()}`;

function buildSku(slug: string, size: string, color?: string | null) {
  const c = color ? `-${color.toUpperCase().replace(/[^A-Z0-9]+/g, '')}` : '';
  return `${slug.toUpperCase()}${c}-${size.toUpperCase()}`.slice(0, 180);
}

type CleanVariant = { size: string; color: string | null; colorHex: string | null; stockQuantity: number; priceDelta: number };

function dedupeVariants(variants: z.infer<typeof variantSchema>[]): CleanVariant[] {
  const map = new Map<string, CleanVariant>();
  for (const v of variants) {
    const color = v.color?.trim() || null;
    map.set(variantKey(color, v.size), {
      size: v.size.trim().toUpperCase(),
      color,
      colorHex: color && v.colorHex ? v.colorHex.toUpperCase() : null,
      stockQuantity: v.stockQuantity,
      priceDelta: v.priceDelta ?? 0
    });
  }
  return [...map.values()];
}

async function loadAdminProduct(id: string) {
  const p = await prisma.product.findUnique({
    where: { id },
    include: { ...productFullInclude, collections: { select: { collectionId: true } } }
  });
  return p ? { ...p, collectionIds: p.collections.map((c) => c.collectionId) } : p;
}

/** Puts a product into exactly these collections (keeps its position in collections it was already in). */
async function setProductCollections(productId: string, collectionIds: string[]) {
  const unique = [...new Set(collectionIds)];
  const valid = await prisma.collection.findMany({ where: { id: { in: unique } }, select: { id: true } });
  const validIds = valid.map((v) => v.id);
  await prisma.collectionProduct.deleteMany({ where: { productId, collectionId: { notIn: validIds } } });
  for (const collectionId of validIds) {
    const exists = await prisma.collectionProduct.findUnique({ where: { collectionId_productId: { collectionId, productId } } });
    if (!exists) {
      const max = await prisma.collectionProduct.aggregate({ where: { collectionId }, _max: { sortOrder: true } });
      await prisma.collectionProduct.create({ data: { collectionId, productId, sortOrder: (max._max.sortOrder ?? -1) + 1 } });
    }
  }
}

/** PUT /admin/products/reorder — body { ids: [...] } in the order they should appear on the shop. */
export async function reorderProducts(req: Request, res: Response) {
  const { ids } = z.object({ ids: z.array(z.string().min(1).max(64)).min(1).max(2000) }).parse(req.body);
  const unique = [...new Set(ids)];
  await prisma.$transaction(unique.map((id, i) => prisma.product.updateMany({ where: { id }, data: { position: i + 1 } })));
  res.json({ success: true, count: unique.length });
}

/** PUT /admin/products/:id/pin — body { pinned }: pinned products stay on top of auto-sorted categories. */
export async function pinProduct(req: Request, res: Response) {
  const { pinned } = z.object({ pinned: z.boolean() }).parse(req.body);
  const product = await prisma.product.update({ where: { id: req.params.id }, data: { pinned }, select: { id: true, pinned: true } });
  res.json({ product });
}

/** POST /admin/products/recount-sales — recount best sellers now. */
export async function recountSales(_req: Request, res: Response) {
  const { recomputeSalesScores } = await import('../services/bestsellers.js');
  const changed = await recomputeSalesScores();
  res.json({ success: true, changed });
}

/** PUT /admin/categories/reorder — body { ids } in display order (menu, slideshow, stories). */
export async function reorderCategories(req: Request, res: Response) {
  const { ids } = z.object({ ids: z.array(z.string().min(1).max(64)).min(1).max(500) }).parse(req.body);
  await prisma.$transaction([...new Set(ids)].map((id, i) => prisma.category.updateMany({ where: { id }, data: { sortOrder: i } })));
  res.json({ success: true });
}

export async function getAdminProducts(req: Request, res: Response) {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const products = await prisma.product.findMany({
    where: search ? { OR: [{ name: { contains: search } }, { slug: { contains: search } }] } : {},
    orderBy: [{ position: 'asc' }, { isFeatured: 'desc' }, { createdAt: 'desc' }],
    take: 500,
    include: { ...productFullInclude, collections: { select: { collectionId: true } } }
  });
  res.set('Cache-Control', 'no-store');
  res.json({
    products: products.map((p) => ({ ...serializeProduct(p), collectionIds: p.collections.map((c) => c.collectionId) }))
  });
}

export async function createProduct(req: Request, res: Response) {
  const data = productSchema.parse(req.body);
  const slug = slugify(data.slug || data.name);
  if (!slug) throw new AppError('Please enter a valid product name', 400);
  if (data.comparePrice && data.comparePrice <= data.basePrice) data.comparePrice = null;

  const categoryId = await resolveCategoryId(data.categoryId, data.categoryName);
  const variants = dedupeVariants(data.variants);

  const product = await prisma.product.create({
    data: {
      name: data.name,
      slug,
      description: data.description,
      details: data.details || null,
      fabricCare: data.fabricCare || null,
      fitGuide: data.fitGuide || null,
      basePrice: data.basePrice,
      comparePrice: data.comparePrice || null,
      isFeatured: data.isFeatured,
      isActive: data.isActive,
      colorGroup: data.colorGroup || null,
      gender: data.gender,
      categoryId,
      images: { create: normaliseImages(data.images, data.gender) },
      variants: {
        create: variants.map((v) => ({
          size: v.size,
          color: v.color,
          colorHex: v.colorHex,
          sku: buildSku(slug, v.size, v.color),
          stockQuantity: v.stockQuantity,
          priceDelta: v.priceDelta
        }))
      }
    },
    include: productFullInclude
  });
  if (data.collectionIds?.length) await setProductCollections(product.id, data.collectionIds);
  res.status(201).json({ product: serializeProduct(await loadAdminProduct(product.id)) });
}

export async function updateProduct(req: Request, res: Response) {
  const { id } = req.params;
  const data = patchSchema(productSchema).parse(req.body);
  const existing = await prisma.product.findUnique({ where: { id }, include: { variants: true } });
  if (!existing) throw new AppError('Product not found', 404);

  const slug = data.slug !== undefined || data.name !== undefined ? slugify(data.slug || data.name || existing.slug) : existing.slug;
  const basePrice = data.basePrice ?? existing.basePrice;
  let comparePrice = data.comparePrice !== undefined ? data.comparePrice : existing.comparePrice;
  if (comparePrice && comparePrice <= basePrice) comparePrice = null;

  const categoryId =
    data.categoryId !== undefined || data.categoryName !== undefined
      ? await resolveCategoryId(data.categoryId, data.categoryName)
      : existing.categoryId;

  await prisma.$transaction(
    async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          ...(data.name !== undefined ? { name: data.name } : {}),
          slug,
          ...(data.description !== undefined ? { description: data.description } : {}),
          ...(data.details !== undefined ? { details: data.details || null } : {}),
          ...(data.fabricCare !== undefined ? { fabricCare: data.fabricCare || null } : {}),
          ...(data.fitGuide !== undefined ? { fitGuide: data.fitGuide || null } : {}),
          basePrice,
          comparePrice: comparePrice || null,
          categoryId,
          ...(data.isFeatured !== undefined ? { isFeatured: data.isFeatured } : {}),
          ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
          ...(data.colorGroup !== undefined ? { colorGroup: data.colorGroup || null } : {}),
          ...(req.body.gender !== undefined && data.gender ? { gender: data.gender } : {})
        }
      });

      if (data.images) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.createMany({ data: normaliseImages(data.images, req.body.gender !== undefined && data.gender ? data.gender : existing.gender).map((img) => ({ ...img, productId: id })) });
      }

      if (data.variants) {
        const incoming = dedupeVariants(data.variants);
        const keys = new Set(incoming.map((v) => variantKey(v.color, v.size)));
        // Remove colour/size combinations that were deleted (cart lines go with them; past orders keep a snapshot).
        const removed = existing.variants.filter((v) => !keys.has(variantKey(v.color, v.size)));
        if (removed.length) {
          await tx.productVariant.deleteMany({ where: { id: { in: removed.map((v) => v.id) } } });
        }
        // Temporary SKUs first so renamed colours never clash with the unique SKU index.
        const kept = existing.variants.filter((v) => keys.has(variantKey(v.color, v.size)));
        for (const v of kept) {
          await tx.productVariant.update({ where: { id: v.id }, data: { sku: `TMP-${v.id}` } });
        }
        for (const v of incoming) {
          const match = kept.find((ev) => variantKey(ev.color, ev.size) === variantKey(v.color, v.size));
          const data = {
            size: v.size,
            color: v.color,
            colorHex: v.colorHex,
            sku: buildSku(slug, v.size, v.color),
            stockQuantity: v.stockQuantity,
            priceDelta: v.priceDelta
          };
          if (match) await tx.productVariant.update({ where: { id: match.id }, data });
          else await tx.productVariant.create({ data: { ...data, productId: id } });
        }
      } else if (slug !== existing.slug) {
        for (const v of existing.variants) {
          await tx.productVariant.update({ where: { id: v.id }, data: { sku: buildSku(slug, v.size, v.color) } });
        }
      }
    },
    { timeout: 20000 }
  );

  if (data.collectionIds) await setProductCollections(id, data.collectionIds);
  res.json({ product: serializeProduct(await loadAdminProduct(id)) });
}

export async function deleteProduct(req: Request, res: Response) {
  const { id } = req.params;
  const product = await prisma.product.findUnique({ where: { id }, include: { _count: { select: { orderItems: true } } } });
  if (!product) throw new AppError('Product not found', 404);

  if (product._count.orderItems > 0) {
    // Keep it for order history, just hide it from the store.
    await prisma.product.update({ where: { id }, data: { isActive: false } });
    res.json({ success: true, archived: true, message: 'Product has past orders, so it was hidden from the store instead of deleted.' });
    return;
  }
  await prisma.product.delete({ where: { id } });
  res.json({ success: true, archived: false });
}

/* ----------------------------------------------------------------------------------------------
 * Categories
 * --------------------------------------------------------------------------------------------*/
const categorySchema = z.object({
  name: z.string().trim().min(2).max(120),
  group: z.enum(['TOP', 'BOTTOM', 'ACCESSORIES']).optional().nullable(),
  description: z.string().max(2000).optional().nullable(),
  imageUrl: imageUrl.optional().nullable().or(z.literal('')),
  sortOrder: z.number().int().optional(),
  autoSort: z.boolean().optional()
});

export async function createCategory(req: Request, res: Response) {
  const data = categorySchema.parse(req.body);
  const category = await prisma.category.create({
    data: {
      name: data.name,
      slug: slugify(data.name),
      description: data.description || null,
      imageUrl: data.imageUrl || null,
      sortOrder: data.sortOrder ?? 0,
      group: data.group || 'TOP',
      autoSort: data.autoSort ?? true
    }
  });
  res.status(201).json({ category });
}

export async function updateCategory(req: Request, res: Response) {
  const data = patchSchema(categorySchema).parse(req.body);
  const category = await prisma.category.update({
    where: { id: req.params.id },
    data: {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.description !== undefined ? { description: data.description || null } : {}),
      ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl || null } : {}),
      ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
      ...(data.group !== undefined ? { group: data.group || 'TOP' } : {}),
      ...(data.autoSort !== undefined ? { autoSort: data.autoSort } : {})
    }
  });
  res.json({ category });
}

export async function deleteCategory(req: Request, res: Response) {
  // Products in this category stay, they just become uncategorised.
  await prisma.category.delete({ where: { id: req.params.id } });
  res.json({ success: true });
}

/* ----------------------------------------------------------------------------------------------
 * Store settings
 * --------------------------------------------------------------------------------------------*/
const settingsSchema = patchSchema(z.object({
  announcementText: z.string().max(1000),
  heroHeadline: z.string().max(190),
  heroSubtitle: z.string().max(1000),
  supportEmail: z.string().trim().email().or(z.literal('')),
  supportPhone: z.string().trim().max(30),
  instagramHandle: z.string().trim().max(100).transform((v) => v.replace(/^@/, '')),
  freeShippingThreshold: z.coerce.number().int().min(0).max(1000000),
  shippingFee: z.coerce.number().int().min(0).max(100000),
  announcementEnabled: z.boolean(),
  googleSiteVerification: z.string().trim().max(300),
  introTagline: z.string().trim().max(80),
  introSubline: z.string().trim().max(80),
  menCoverImage: z.string().trim().max(2000).refine((v) => !v || /^https?:\/\//.test(v) || v.startsWith('/'), 'Cover image must be uploaded or a full URL'),
  womenCoverImage: z.string().trim().max(2000).refine((v) => !v || /^https?:\/\//.test(v) || v.startsWith('/'), 'Cover image must be uploaded or a full URL'),
  heroDesktopImage: z.string().trim().max(2000).refine((v) => !v || /^https?:\/\//.test(v) || v.startsWith('/'), 'Hero image must be a full URL'),
  heroMobileImage: z.string().trim().max(2000).refine((v) => !v || /^https?:\/\//.test(v) || v.startsWith('/'), 'Hero image must be a full URL'),
  heroDesktopVideo: z.string().trim().max(2000).refine((v) => !v || /^\/media\/[0-9a-f-]{36}\.(mp4|webm|mov)$/i.test(v) || /^https:\/\//.test(v), 'Hero video must be an uploaded video'),
  heroMobileVideo: z.string().trim().max(2000).refine((v) => !v || /^\/media\/[0-9a-f-]{36}\.(mp4|webm|mov)$/i.test(v) || /^https:\/\//.test(v), 'Hero video must be an uploaded video'),
  heroLink: z.string().trim().max(500),
  legalName: z.string().trim().max(190),
  businessAddress: z.string().trim().max(1000),
  grievanceOfficer: z.string().trim().max(190),
  gstin: z.string().trim().toUpperCase().max(15).refine((v) => !v || /^[0-9A-Z]{15}$/.test(v), 'GSTIN must be 15 letters/numbers'),
  jurisdictionCity: z.string().trim().max(100),
  codEnabled: z.boolean(),
  codFee: z.coerce.number().int().min(0).max(1000),
  codMaxOrder: z.coerce.number().int().min(0).max(1000000),
  heroCtaText: z.string().trim().max(60),
  latestDropTitle: z.string().trim().max(100),
  seoTitle: z.string().max(300),
  seoText: z.string().max(20000),
  shippingInfo: z.string().max(5000),
  careInfo: z.string().max(5000)
}));

export async function getAdminStoreSettings(_req: Request, res: Response) {
  res.json({ settings: await getSettings() });
}

export async function updateAdminStoreSettings(req: Request, res: Response) {
  const data = settingsSchema.parse(req.body);
  const settings = await saveSettings(data);
  res.json({ success: true, settings });
}

/* ----------------------------------------------------------------------------------------------
 * Discount codes (stored in the Coupon table and applied at checkout)
 * --------------------------------------------------------------------------------------------*/
function toDiscountDto(c: any) {
  return {
    id: c.id,
    code: c.code,
    type: c.discountType,
    // percentage → percent; fixed → rupees
    value: c.discountType === DiscountType.FIXED ? c.discountValue / 100 : c.discountValue,
    minOrderPaise: c.minOrderPaise,
    maxDiscountPaise: c.maxDiscountPaise ?? null,
    isActive: c.isActive,
    expiresAt: c.validUntil ? c.validUntil.toISOString().slice(0, 10) : '',
    maxUses: c.maxUses,
    usedCount: c.usedCount
  };
}

const discountSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .transform((v) => v.toUpperCase())
    .refine((v) => /^[A-Z0-9_-]+$/.test(v), 'Use only letters, numbers, - and _'),
  type: z.enum(['PERCENTAGE', 'FIXED']),
  value: z.coerce.number().positive(),
  minOrderINR: z.coerce.number().min(0).default(0),
  maxDiscountINR: z.coerce.number().min(0).max(1000000).optional().nullable(),
  expiresAt: z.string().optional().or(z.literal('')),
  isActive: z.boolean().default(true),
  maxUses: z.coerce.number().int().positive().optional().nullable()
});

export async function getAdminDiscounts(_req: Request, res: Response) {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ discounts: coupons.map(toDiscountDto) });
}

export async function createAdminDiscount(req: Request, res: Response) {
  const data = discountSchema.parse(req.body);
  if (data.type === 'PERCENTAGE' && data.value > 90) throw new AppError('Percentage discount cannot be more than 90%', 400);
  let validUntil: Date | null = null;
  if (data.expiresAt) {
    validUntil = new Date(`${data.expiresAt}T23:59:59+05:30`);
    if (isNaN(validUntil.getTime())) throw new AppError('Invalid expiry date', 400);
  }
  const coupon = await prisma.coupon.create({
    data: {
      code: data.code,
      discountType: data.type === 'FIXED' ? DiscountType.FIXED : DiscountType.PERCENTAGE,
      discountValue: data.type === 'FIXED' ? Math.round(data.value * 100) : Math.round(data.value),
      minOrderPaise: Math.round(data.minOrderINR * 100),
      maxDiscountPaise: data.type === 'PERCENTAGE' && data.maxDiscountINR && data.maxDiscountINR > 0 ? Math.round(data.maxDiscountINR * 100) : null,
      isActive: data.isActive,
      validUntil,
      maxUses: data.maxUses ?? null
    }
  });
  res.status(201).json({ success: true, discount: toDiscountDto(coupon) });
}

const discountUpdateSchema = z.object({
  value: z.coerce.number().positive().optional(),
  minOrderINR: z.coerce.number().min(0).optional(),
  maxDiscountINR: z.coerce.number().min(0).max(1000000).optional().nullable(),
  expiresAt: z.string().optional().or(z.literal('')),
  isActive: z.boolean().optional(),
  // null / empty = unlimited
  maxUses: z.coerce.number().int().positive().optional().nullable()
});

/** Edit an existing code (usage limit, value, minimum order, expiry). The code text itself is not editable. */
export async function updateAdminDiscount(req: Request, res: Response) {
  const coupon = await prisma.coupon.findFirst({ where: { OR: [{ id: req.params.id }, { code: req.params.id }] } });
  if (!coupon) throw new AppError('Discount code not found', 404);
  const raw = req.body || {};
  if (raw.maxUses === '') raw.maxUses = null;
  const data = discountUpdateSchema.parse(raw);
  const patch: Record<string, any> = {};
  if (data.value !== undefined) {
    if (coupon.discountType === DiscountType.PERCENTAGE && data.value > 90) throw new AppError('Percentage discount cannot be more than 90%', 400);
    patch.discountValue = coupon.discountType === DiscountType.FIXED ? Math.round(data.value * 100) : Math.round(data.value);
  }
  if (data.minOrderINR !== undefined) patch.minOrderPaise = Math.round(data.minOrderINR * 100);
  if (data.maxDiscountINR !== undefined && coupon.discountType === DiscountType.PERCENTAGE) {
    patch.maxDiscountPaise = data.maxDiscountINR && data.maxDiscountINR > 0 ? Math.round(data.maxDiscountINR * 100) : null;
  }
  if (data.expiresAt !== undefined) {
    if (data.expiresAt) {
      const d = new Date(`${data.expiresAt}T23:59:59+05:30`);
      if (isNaN(d.getTime())) throw new AppError('Invalid expiry date', 400);
      patch.validUntil = d;
    } else {
      patch.validUntil = null;
    }
  }
  if (data.isActive !== undefined) patch.isActive = data.isActive;
  if (data.maxUses !== undefined) patch.maxUses = data.maxUses;
  const updated = await prisma.coupon.update({ where: { id: coupon.id }, data: patch });
  res.json({ success: true, discount: toDiscountDto(updated) });
}

export async function toggleAdminDiscount(req: Request, res: Response) {
  const coupon = await prisma.coupon.findFirst({ where: { OR: [{ id: req.params.id }, { code: req.params.id }] } });
  if (!coupon) throw new AppError('Discount code not found', 404);
  const updated = await prisma.coupon.update({ where: { id: coupon.id }, data: { isActive: !coupon.isActive } });
  res.json({ success: true, discount: toDiscountDto(updated) });
}

export async function deleteAdminDiscount(req: Request, res: Response) {
  await prisma.coupon.deleteMany({ where: { OR: [{ id: req.params.id }, { code: req.params.id }] } });
  res.json({ success: true });
}

/* ----------------------------------------------------------------------------------------------
 * Newsletter subscribers
 * --------------------------------------------------------------------------------------------*/
export async function exportSubscribers(req: Request, res: Response) {
  const subs = await prisma.subscriber.findMany({ orderBy: { createdAt: 'desc' } });
  if (req.query.format === 'json') {
    res.json({ total: subs.length, subscribers: subs });
    return;
  }
  const csv = ['email,subscribed_at', ...subs.map((s) => `${s.email},${s.createdAt.toISOString()}`)].join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="levix-subscribers.csv"');
  res.send(csv);
}

/* ----------------------------------------------------------------------------------------------
 * Curated collections (homepage sections, banner slideshow, menu)
 * --------------------------------------------------------------------------------------------*/
const collectionSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().max(120).optional(),
  description: z.string().max(5000).optional().nullable(),
  bannerImageUrl: imageUrl.optional().nullable().or(z.literal('')),
  mobileBannerUrl: imageUrl.optional().nullable().or(z.literal('')),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
  homeLayout: z.enum(['NONE', 'CAROUSEL', 'GRID']).default('CAROUSEL'),
  showInGallery: z.boolean().default(false),
  showInMenu: z.boolean().default(true),
  productIds: z.array(z.string().max(64)).max(500).optional()
});

export async function getAdminCollections(_req: Request, res: Response) {
  const collections = await prisma.collection.findMany({
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    include: { products: { orderBy: { sortOrder: 'asc' }, select: { productId: true } } }
  });
  res.set('Cache-Control', 'no-store');
  res.json({
    collections: collections.map(({ products, ...c }) => ({ ...c, productIds: products.map((p) => p.productId) }))
  });
}

async function setCollectionProducts(collectionId: string, productIds: string[]) {
  const unique = [...new Set(productIds)];
  const valid = new Set((await prisma.product.findMany({ where: { id: { in: unique } }, select: { id: true } })).map((p) => p.id));
  const ordered = unique.filter((id) => valid.has(id));
  await prisma.$transaction([
    prisma.collectionProduct.deleteMany({ where: { collectionId } }),
    prisma.collectionProduct.createMany({ data: ordered.map((productId, idx) => ({ collectionId, productId, sortOrder: idx })) })
  ]);
}

export async function createCollection(req: Request, res: Response) {
  const data = collectionSchema.parse(req.body);
  const slug = slugify(data.slug || data.name);
  const clash = await prisma.category.findUnique({ where: { slug } });
  if (clash) throw new AppError(`"${slug}" is already used by a category. Choose a different name or handle.`, 409);
  const collection = await prisma.collection.create({
    data: {
      name: data.name,
      slug,
      description: data.description || null,
      bannerImageUrl: data.bannerImageUrl || null,
      mobileBannerUrl: data.mobileBannerUrl || null,
      isActive: data.isActive,
      sortOrder: data.sortOrder,
      homeLayout: data.homeLayout,
      showInGallery: data.showInGallery,
      showInMenu: data.showInMenu
    }
  });
  if (data.productIds) await setCollectionProducts(collection.id, data.productIds);
  res.status(201).json({ collection });
}

export async function updateCollection(req: Request, res: Response) {
  const data = patchSchema(collectionSchema).parse(req.body);
  const existing = await prisma.collection.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError('Collection not found', 404);
  const slug = data.slug !== undefined ? slugify(data.slug || data.name || existing.name) : existing.slug;
  if (slug !== existing.slug && (await prisma.category.findUnique({ where: { slug } }))) {
    throw new AppError(`"${slug}" is already used by a category.`, 409);
  }
  const collection = await prisma.collection.update({
    where: { id: existing.id },
    data: {
      ...(data.name !== undefined ? { name: data.name } : {}),
      slug,
      ...(data.description !== undefined ? { description: data.description || null } : {}),
      ...(data.bannerImageUrl !== undefined ? { bannerImageUrl: data.bannerImageUrl || null } : {}),
      ...(data.mobileBannerUrl !== undefined ? { mobileBannerUrl: data.mobileBannerUrl || null } : {}),
      ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
      ...(data.homeLayout !== undefined ? { homeLayout: data.homeLayout } : {}),
      ...(data.showInGallery !== undefined ? { showInGallery: data.showInGallery } : {}),
      ...(data.showInMenu !== undefined ? { showInMenu: data.showInMenu } : {})
    }
  });
  if (data.productIds) await setCollectionProducts(collection.id, data.productIds);
  res.json({ collection });
}

export async function deleteCollection(req: Request, res: Response) {
  await prisma.collection.delete({ where: { id: req.params.id } });
  res.json({ success: true });
}

/* ----------------------------------------------------------------------------------------------
 * Notifications (web push)
 * --------------------------------------------------------------------------------------------*/
const pushSchema = z.object({
  title: z.string().trim().min(2, 'Add a title').max(80),
  body: z.string().trim().min(2, 'Add a message').max(240),
  url: z
    .string()
    .trim()
    .max(500)
    .refine((v) => !v || v.startsWith('/') || /^https:\/\//.test(v), 'Link must start with / or https://')
    .default('/'),
  imageUrl: z.string().trim().max(2000).optional().nullable()
});

export async function getPushOverview(_req: Request, res: Response) {
  const [total, android, ios, desktop, signedIn, campaigns] = await Promise.all([
    prisma.pushSubscription.count(),
    prisma.pushSubscription.count({ where: { platform: 'android' } }),
    prisma.pushSubscription.count({ where: { platform: 'ios' } }),
    prisma.pushSubscription.count({ where: { platform: 'desktop' } }),
    prisma.pushSubscription.count({ where: { userId: { not: null } } }),
    prisma.pushCampaign.findMany({ orderBy: { createdAt: 'desc' }, take: 30 })
  ]);
  const devices = await prisma.pushSubscription.findMany({
    orderBy: { createdAt: 'desc' },
    take: 200,
    select: { id: true, endpoint: true, platform: true, failCount: true, lastStatus: true, lastSentAt: true, createdAt: true, user: { select: { email: true, name: true } } }
  });
  res.set('Cache-Control', 'no-store');
  res.json({
    subscribers: { total, android, ios, desktop, signedIn },
    campaigns,
    devices: devices.map(({ endpoint, user, ...d }) => {
      let service = 'other';
      try {
        const host = new URL(endpoint).host;
        service = host.includes('apple') ? 'Apple' : host.includes('google') ? 'Google (Chrome)' : host.includes('mozilla') ? 'Mozilla (Firefox)' : host.includes('windows') || host.includes('microsoft') ? 'Microsoft (Edge)' : host;
      } catch {
        /* keep 'other' */
      }
      return { ...d, service, user: user ? user.name || user.email : null };
    })
  });
}

export async function sendPushCampaign(req: Request, res: Response) {
  const data = pushSchema.parse(req.body);
  const result = await pushToAll({ title: data.title, body: data.body, url: data.url || '/', image: data.imageUrl || null, tag: 'levix-drop' });
  const campaign = await prisma.pushCampaign.create({
    data: {
      title: data.title,
      body: data.body,
      url: data.url || '/',
      imageUrl: data.imageUrl || null,
      targetCount: result.target,
      sentCount: result.sent,
      failedCount: result.failed
    }
  });
  res.json({ success: true, campaign, removed: result.removed });
}

/** Sends the notification only to the admin's own devices (to preview before sending to everyone). */
export async function sendPushTest(req: Request, res: Response) {
  const data = pushSchema.parse(req.body);
  const result = await pushToUser(req.user!.id, { title: data.title, body: data.body, url: data.url || '/', image: data.imageUrl || null, tag: 'levix-test' });
  if (!result.target) {
    throw new AppError('This device is not subscribed yet. Turn on notifications on your phone (signed in as admin), then try again.', 400);
  }
  res.json({ success: true, ...result });
}

/** POST /admin/orders/:id/refund — full Razorpay refund of a paid online order (also cancels it). */
export async function refundAdminOrder(req: Request, res: Response) {
  const before = await prisma.order.findUnique({ where: { id: req.params.id }, include: { items: true } });
  if (!before) throw new AppError('Order not found', 404);
  // Refunding = cancelling: cancel first (and put stock back once), then refund.
  // If Razorpay then refuses, the order stays cancelled and the refund can be retried.
  if (before.paymentMethod !== 'COD' && before.paymentStatus === PaymentStatus.PAID && before.status !== OrderStatus.CANCELLED) {
    await prisma.$transaction(async (tx) => {
      if (before.stockDeducted) {
        for (const item of before.items) {
          if (item.variantId) await tx.productVariant.updateMany({ where: { id: item.variantId }, data: { stockQuantity: { increment: item.quantity } } });
        }
      }
      await tx.order.update({ where: { id: before.id }, data: { status: OrderStatus.CANCELLED, stockDeducted: false } });
    });
  }
  const result = await refundOrder(req.params.id);
  const full = await prisma.order.findUnique({ where: { id: req.params.id }, include: { items: true, payment: { select: { razorpayPaymentId: true, status: true } } } });
  const { accessKey, ...o } = full!;
  res.json({ success: true, alreadyRefunded: result.alreadyRefunded, order: { ...o, shippingAddress: formatAddress(o.shippingAddressSnapshot) } });
}


/** Customers who shared their Instagram ID, ranked by orders and spend. */
export async function getInstagramCustomers(req: Request, res: Response) {
  const take = Math.min(500, Math.max(1, parseInt(String(req.query.limit || '200'), 10) || 200));
  const rows = await prisma.order.groupBy({
    by: ['instagram'],
    where: { instagram: { not: null }, ...COUNTED_ORDER },
    _count: { _all: true },
    _sum: { totalPaise: true },
    _max: { createdAt: true },
    orderBy: [{ _count: { instagram: 'desc' } }],
    take
  });
  const handles = rows.map((r) => r.instagram!).filter(Boolean);
  // Latest name / email used with each handle.
  const latest = handles.length
    ? await prisma.order.findMany({
        where: { instagram: { in: handles } },
        orderBy: { createdAt: 'desc' },
        select: { instagram: true, customerName: true, customerEmail: true, customerPhone: true }
      })
    : [];
  const who = new Map<string, (typeof latest)[number]>();
  latest.forEach((o) => o.instagram && !who.has(o.instagram) && who.set(o.instagram, o));
  const totalWithIg = await prisma.order.count({ where: { instagram: { not: null }, ...COUNTED_ORDER } });
  const totalAll = await prisma.order.count({ where: COUNTED_ORDER });

  res.set('Cache-Control', 'no-store');
  res.json({
    customers: rows
      .map((r) => ({
        instagram: r.instagram,
        orders: r._count._all,
        spentPaise: r._sum.totalPaise || 0,
        lastOrderAt: r._max.createdAt,
        name: who.get(r.instagram!)?.customerName || null,
        email: who.get(r.instagram!)?.customerEmail || null,
        phone: who.get(r.instagram!)?.customerPhone || null
      }))
      .sort((a, b) => b.orders - a.orders || b.spentPaise - a.spentPaise),
    summary: { handles: rows.length, ordersWithInstagram: totalWithIg, allOrders: totalAll }
  });
}
