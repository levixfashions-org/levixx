var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/config/env.ts
function cleanSecret(v) {
  return String(v ?? "").trim().replace(/^['"`]+|['"`]+$/g, "").trim();
}
function isAdminEmail(email) {
  if (!email) return false;
  return env.ADMIN_EMAILS.includes(email.trim().toLowerCase());
}
var import_dotenv, import_zod, envSchema, parsed, data, env, isProduction;
var init_env = __esm({
  "src/config/env.ts"() {
    import_dotenv = __toESM(require("dotenv"), 1);
    import_zod = require("zod");
    import_dotenv.default.config();
    envSchema = import_zod.z.object({
      NODE_ENV: import_zod.z.string().default("production"),
      PORT: import_zod.z.union([import_zod.z.string(), import_zod.z.number()]).optional(),
      DATABASE_URL: import_zod.z.string().optional().default(""),
      FRONTEND_URL: import_zod.z.string().optional().default("https://thelevix.shop"),
      // Comma separated list of owner/admin emails (must be Firebase-verified emails)
      ADMIN_EMAILS: import_zod.z.string().optional().default("levixfashions@gmail.com"),
      // Firebase Admin (only the project id is required to verify ID tokens)
      FIREBASE_PROJECT_ID: import_zod.z.string().optional(),
      VITE_FIREBASE_PROJECT_ID: import_zod.z.string().optional(),
      FIREBASE_CLIENT_EMAIL: import_zod.z.string().optional(),
      FIREBASE_PRIVATE_KEY: import_zod.z.string().optional(),
      FIREBASE_SERVICE_ACCOUNT_PATH: import_zod.z.string().optional(),
      FIREBASE_SERVICE_ACCOUNT_JSON: import_zod.z.string().optional(),
      SMTP_HOST: import_zod.z.string().optional(),
      SMTP_PORT: import_zod.z.string().optional(),
      SMTP_USER: import_zod.z.string().optional(),
      SMTP_PASS: import_zod.z.string().optional(),
      MAIL_FROM_NAME: import_zod.z.string().optional(),
      // Razorpay
      RAZORPAY_KEY_ID: import_zod.z.string().optional().default(""),
      RAZORPAY_KEY_SECRET: import_zod.z.string().optional().default(""),
      RAZORPAY_WEBHOOK_SECRET: import_zod.z.string().optional().default("")
    }).passthrough();
    parsed = envSchema.safeParse(process.env);
    if (!parsed.success) {
      console.warn("\u26A0\uFE0F Environment configuration warning:", parsed.error.format());
    }
    data = parsed.success ? parsed.data : process.env;
    env = {
      NODE_ENV: String(data.NODE_ENV || "production"),
      DATABASE_URL: String(data.DATABASE_URL || ""),
      FRONTEND_URL: String(data.FRONTEND_URL || "https://thelevix.shop").replace(/\/+$/, ""),
      ADMIN_EMAILS: String(data.ADMIN_EMAILS || "levixfashions@gmail.com").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean),
      FIREBASE_PROJECT_ID: data.FIREBASE_PROJECT_ID || data.VITE_FIREBASE_PROJECT_ID || "",
      FIREBASE_CLIENT_EMAIL: data.FIREBASE_CLIENT_EMAIL,
      FIREBASE_PRIVATE_KEY: data.FIREBASE_PRIVATE_KEY,
      FIREBASE_SERVICE_ACCOUNT_PATH: data.FIREBASE_SERVICE_ACCOUNT_PATH,
      FIREBASE_SERVICE_ACCOUNT_JSON: data.FIREBASE_SERVICE_ACCOUNT_JSON,
      // Outgoing email (Hostinger mailbox by default)
      SMTP_HOST: String(data.SMTP_HOST || "smtp.hostinger.com"),
      SMTP_PORT: Number(data.SMTP_PORT || 465),
      SMTP_USER: String(data.SMTP_USER || ""),
      SMTP_PASS: String(data.SMTP_PASS || ""),
      MAIL_FROM_NAME: String(data.MAIL_FROM_NAME || "LEVIX"),
      // Keys pasted into a hosting panel often pick up spaces or quotes — clean them so Razorpay accepts them.
      RAZORPAY_KEY_ID: cleanSecret(data.RAZORPAY_KEY_ID),
      RAZORPAY_KEY_SECRET: cleanSecret(data.RAZORPAY_KEY_SECRET),
      RAZORPAY_WEBHOOK_SECRET: cleanSecret(data.RAZORPAY_WEBHOOK_SECRET)
    };
    isProduction = env.NODE_ENV === "production";
  }
});

// src/config/db.ts
var import_client, globalForPrisma, prisma;
var init_db = __esm({
  "src/config/db.ts"() {
    import_client = require("@prisma/client");
    globalForPrisma = globalThis;
    prisma = globalForPrisma.__levixPrisma ?? new import_client.PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"]
    });
    globalForPrisma.__levixPrisma = prisma;
  }
});

// src/services/store.ts
function toPublic(row) {
  const out = {};
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    const v = row?.[key];
    out[key] = v === null || v === void 0 ? DEFAULT_SETTINGS[key] : v;
  }
  return out;
}
function invalidateSettingsCache() {
  cache = null;
}
async function getSettings() {
  if (cache && cache.expires > Date.now()) return cache.value;
  const row = await prisma.storeSetting.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default", ...DEFAULT_SETTINGS }
  });
  const value = toPublic(row);
  cache = { value, expires: Date.now() + CACHE_MS };
  return value;
}
async function saveSettings(data2) {
  const row = await prisma.storeSetting.upsert({
    where: { id: "default" },
    update: data2,
    create: { id: "default", ...DEFAULT_SETTINGS, ...data2 }
  });
  const value = toPublic(row);
  cache = { value, expires: Date.now() + CACHE_MS };
  return value;
}
function calculateShippingPaise(subtotalPaise, settings) {
  if (subtotalPaise <= 0) return 0;
  const threshold = Math.max(0, settings.freeShippingThreshold) * 100;
  if (threshold === 0 || subtotalPaise >= threshold) return 0;
  return Math.max(0, settings.shippingFee) * 100;
}
async function ensureStoreDefaults() {
  for (const c of DEFAULT_CATEGORIES) {
    await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: c });
  }
  await getSettings();
  const row = await prisma.storeSetting.findUnique({ where: { id: "default" }, select: { defaultsVersion: true } });
  if ((row?.defaultsVersion ?? 0) < 1) {
    for (const d of DEFAULT_DROPS) {
      const exists = await prisma.collection.findUnique({ where: { slug: d.slug } });
      if (!exists) {
        await prisma.collection.create({
          data: { ...d, homeLayout: "CAROUSEL", showInMenu: true, showInGallery: false, isActive: true }
        });
      }
    }
    await prisma.storeSetting.update({ where: { id: "default" }, data: { defaultsVersion: 1 } });
    console.log("\u2713 Created default drop collections (1st, 2nd, 3rd Drop).");
  }
  if ((row?.defaultsVersion ?? 0) < 2) {
    const current = await prisma.storeSetting.findUnique({ where: { id: "default" }, select: { announcementText: true } });
    const text = current?.announcementText || "";
    if (/EXCHANGE/i.test(text)) {
      const cleaned = text.split("\u2022").map((part) => part.trim()).filter((part) => part && !/EXCHANGE/i.test(part)).join(" \u2022 ");
      await prisma.storeSetting.update({ where: { id: "default" }, data: { announcementText: cleaned ? `${cleaned} \u2022 ` : "" } });
    }
    await prisma.storeSetting.update({ where: { id: "default" }, data: { defaultsVersion: 2 } });
  }
  if ((row?.defaultsVersion ?? 0) < 3) {
    const cur = await prisma.storeSetting.findUnique({ where: { id: "default" }, select: { announcementText: true, shippingInfo: true } });
    const ann = (cur?.announcementText || "").split("\u2022").map((part) => part.trim()).filter((part) => part && !/(SHIPPING|DELIVERY)/i.test(part));
    const info = (cur?.shippingInfo || "").split("\n").map((l) => l.trim()).filter((l) => l && !/free[- ](delivery|shipping)/i.test(l));
    await prisma.storeSetting.update({
      where: { id: "default" },
      data: {
        freeShippingThreshold: 0,
        announcementText: ["FREE DELIVERY ON ALL ORDERS", ...ann].join(" \u2022 ") + " \u2022 ",
        shippingInfo: ["Free delivery pan-India on every order, no minimum.", ...info].join("\n"),
        defaultsVersion: 3
      }
    });
    cache = null;
    console.log("\u2713 Free delivery on all orders switched on.");
  }
  if ((row?.defaultsVersion ?? 0) < 4) {
    const MRP = 79900;
    const updated = await prisma.product.updateMany({
      where: { basePrice: { lt: MRP }, OR: [{ comparePrice: null }, { comparePrice: { lte: MRP } }] },
      data: { comparePrice: MRP }
    });
    await prisma.storeSetting.update({ where: { id: "default" }, data: { defaultsVersion: 4 } });
    console.log(`\u2713 Set MRP \u20B9799 on ${updated.count} products (selling prices unchanged).`);
  }
  if ((row?.defaultsVersion ?? 0) < 5) {
    const SITE3 = (process.env.FRONTEND_URL || "https://thelevix.shop").replace(/\/+$/, "");
    const slug = "shri-ram-overlength-tee-beige";
    if (!await prisma.product.findUnique({ where: { slug } })) {
      const category = await prisma.category.findUnique({ where: { slug: "overlength-t-shirts" } });
      const ref = category ? await prisma.product.findFirst({ where: { categoryId: category.id, NOT: { details: null } }, orderBy: { createdAt: "asc" } }) : null;
      const drop = await prisma.collection.findUnique({ where: { slug: "first-drop" } });
      const sizes = ["S", "M", "L", "XL", "XXL"];
      await prisma.product.create({
        data: {
          name: "Shri Ram Overlength Tee \u2013 Beige",
          slug,
          description: 'Carry the calm before the arrow. A hand-inked back print of Shri Ram standing tall with his bow against a rising sun, with "\u0936\u094D\u0930\u0940 \u0930\u093E\u092E" in Devanagari \u2014 and a smaller archer print on the front chest. Printed in deep brown on a soft beige base, cut in our signature overlength, drop-shoulder fit. Unisex.',
          details: ref?.details ?? null,
          fabricCare: ref?.fabricCare ?? null,
          fitGuide: ref?.fitGuide ?? null,
          basePrice: 54900,
          comparePrice: 79900,
          categoryId: category?.id ?? null,
          gender: "UNISEX",
          colorGroup: "NEUTRALS",
          isActive: true,
          images: {
            create: [1, 2, 3, 4].map((n, i) => ({
              url: `${SITE3}/catalog/shri-ram-overlength-${n}.jpg`,
              altText: ["Front on him", "Back on him", "Front on her", "Back on her"][i],
              sortOrder: i,
              isCover: i === 0
            }))
          },
          variants: {
            create: sizes.map((size) => ({
              size,
              color: "Beige",
              colorHex: "#E6D7BD",
              sku: `${slug.toUpperCase()}-BEIGE-${size}`,
              stockQuantity: 10
            }))
          },
          ...drop ? { collections: { create: [{ collectionId: drop.id, sortOrder: 0 }] } } : {}
        }
      });
      console.log("\u2713 Added Shri Ram Overlength Tee \u2013 Beige.");
    }
    await prisma.storeSetting.update({
      where: { id: "default" },
      data: {
        heroDesktopVideo: `${SITE3}/videos/hero-offer-desktop-sound.mp4`,
        heroMobileVideo: `${SITE3}/videos/hero-offer-mobile-sound.mp4`,
        defaultsVersion: 5
      }
    });
    cache = null;
    console.log("\u2713 Homepage videos switched to the offer-price versions.");
  }
  if ((row?.defaultsVersion ?? 0) < 6) {
    const SITE3 = (process.env.FRONTEND_URL || "https://thelevix.shop").replace(/\/+$/, "");
    const cur = await prisma.storeSetting.findUnique({ where: { id: "default" }, select: { heroDesktopVideo: true, heroMobileVideo: true } });
    const swap = (v, kind) => !v || /\/videos\/hero-offer-(desktop|mobile)\.mp4$/.test(v) ? `${SITE3}/videos/hero-offer-${kind}-sound.mp4` : v;
    await prisma.storeSetting.update({
      where: { id: "default" },
      data: {
        heroDesktopVideo: swap(cur?.heroDesktopVideo, "desktop"),
        heroMobileVideo: swap(cur?.heroMobileVideo, "mobile"),
        defaultsVersion: 6
      }
    });
    cache = null;
    console.log("\u2713 Homepage videos now include sound.");
  }
  if ((row?.defaultsVersion ?? 0) < 7) {
    const SITE3 = (process.env.FRONTEND_URL || "https://thelevix.shop").replace(/\/+$/, "");
    const covers = {
      "overlength-t-shirts": "/media/00824b88-6976-4cc6-b171-4ae02c086404.jpg",
      // Hare Krishna – blue Krishna back print
      "waffle-boxy-fit-full-sleeves": "/media/d00265fc-31ed-4a0b-bc96-7515bccbcd52.jpg",
      // Sacred Vine – off white
      "acid-wash-t-shirts": "/media/d91fcd40-184c-43b1-a7b1-6645545e3e15.jpg"
      // Lone Wolf – acid red
    };
    for (const [slug, path4] of Object.entries(covers)) {
      const [cat, file] = await Promise.all([
        prisma.category.findUnique({ where: { slug }, select: { id: true, imageUrl: true } }),
        prisma.mediaFile.findUnique({ where: { id: path4.slice(7, 43) }, select: { id: true } }).catch(() => null)
      ]);
      if (cat && file && (!cat.imageUrl || cat.imageUrl.includes("images.unsplash.com"))) {
        await prisma.category.update({ where: { id: cat.id }, data: { imageUrl: `${SITE3}${path4}` } });
      }
    }
    await prisma.storeSetting.update({ where: { id: "default" }, data: { defaultsVersion: 7 } });
    console.log("\u2713 Category covers set to LEVIX product photos.");
  }
  if ((row?.defaultsVersion ?? 0) < 8) {
    const SITE3 = (process.env.FRONTEND_URL || "https://thelevix.shop").replace(/\/+$/, "");
    const banners = {
      "overlength-t-shirts": "cat-overlength.jpg",
      "waffle-boxy-fit-full-sleeves": "cat-waffle.jpg",
      "acid-wash-t-shirts": "cat-acid.jpg"
    };
    const v7 = ["00824b88-6976-4cc6-b171-4ae02c086404", "d00265fc-31ed-4a0b-bc96-7515bccbcd52", "d91fcd40-184c-43b1-a7b1-6645545e3e15"];
    for (const [slug, file] of Object.entries(banners)) {
      const cat = await prisma.category.findUnique({ where: { slug }, select: { id: true, imageUrl: true } });
      const cur = cat?.imageUrl || "";
      if (cat && (!cur || cur.includes("images.unsplash.com") || v7.some((id) => cur.includes(id)))) {
        await prisma.category.update({ where: { id: cat.id }, data: { imageUrl: `${SITE3}/catalog/${file}` } });
      }
    }
    await prisma.storeSetting.update({ where: { id: "default" }, data: { defaultsVersion: 8 } });
    console.log("\u2713 Category banners updated (full-length, no cropping).");
  }
  if ((row?.defaultsVersion ?? 0) < 9) {
    const cats = await prisma.category.findMany({ where: { imageUrl: { contains: "/catalog/cat-" } }, select: { id: true, imageUrl: true } });
    for (const c of cats) {
      const next = (c.imageUrl || "").replace(/\/catalog\/cat-(overlength|waffle|acid)\.jpg(#lx=[\d.,]+)?$/, "/catalog/cat-$1-v2.jpg$2");
      if (next !== c.imageUrl) await prisma.category.update({ where: { id: c.id }, data: { imageUrl: next } });
    }
    await prisma.storeSetting.update({ where: { id: "default" }, data: { defaultsVersion: 9 } });
    cache = null;
    console.log("\u2713 Category banners sharpened.");
  }
  if ((row?.defaultsVersion ?? 0) < 10) {
    const cur = await prisma.storeSetting.findUnique({ where: { id: "default" }, select: { shippingInfo: true } });
    const info = (cur?.shippingInfo || "").replace(/1\s*[–-]\s*3 business days/g, "2\u20135 business days");
    await prisma.storeSetting.update({ where: { id: "default" }, data: { shippingInfo: info || void 0, defaultsVersion: 10 } });
    cache = null;
    console.log("\u2713 Dispatch time updated to 2\u20135 business days.");
  }
  if ((row?.defaultsVersion ?? 0) < 11) {
    await prisma.collection.updateMany({ where: { homeLayout: "NONE" }, data: { homeLayout: "CAROUSEL" } });
    await prisma.storeSetting.update({ where: { id: "default" }, data: { defaultsVersion: 11 } });
    cache = null;
    console.log("\u2713 All collections now appear on the homepage.");
  }
}
var DEFAULT_SETTINGS, DEFAULT_CATEGORIES, cache, CACHE_MS, DEFAULT_DROPS;
var init_store = __esm({
  "src/services/store.ts"() {
    init_db();
    DEFAULT_SETTINGS = {
      announcementText: "FREE DELIVERY ON ALL ORDERS \u2022 THE 1ST DROP IS LIVE \u2022 SECURE CHECKOUT \u2022 ",
      heroHeadline: "STREETWEAR ARCHITECTURE",
      heroSubtitle: "Heavyweight Custom-Milled Silhouettes & Limited Private Drops.",
      supportEmail: "levixfashions@gmail.com",
      supportPhone: "",
      instagramHandle: "thelevix.shop",
      freeShippingThreshold: 0,
      shippingFee: 150,
      announcementEnabled: false,
      menCoverImage: "",
      googleSiteVerification: "",
      introTagline: "Level up your style",
      introSubline: "The 1st Drop is live",
      womenCoverImage: "",
      heroDesktopImage: "",
      heroMobileImage: "",
      heroDesktopVideo: "",
      heroMobileVideo: "",
      legalName: "LEVIX",
      businessAddress: "",
      grievanceOfficer: "",
      gstin: "",
      jurisdictionCity: "",
      codEnabled: false,
      codFee: 0,
      codMaxOrder: 0,
      heroLink: "/collections/all-products",
      heroCtaText: "Shop now",
      latestDropTitle: "Latest drop",
      seoTitle: "Feel the Luxury of Premium Streetwear with LEVIX",
      seoText: "LEVIX is an independent streetwear label built around heavyweight fabrics, oversized silhouettes and limited drops. Every piece is designed to drape well, last long and look better with every wear.",
      shippingInfo: "Free delivery pan-India on every order, no minimum.\nDispatched within 2\u20135 business days.\nTracking shared as soon as your order ships.",
      careInfo: "Wash cold, inside out.\nDo not bleach.\nDo not tumble dry.\nIron on reverse, avoiding prints."
    };
    DEFAULT_CATEGORIES = [
      {
        name: "Overlength T-Shirts",
        slug: "overlength-t-shirts",
        description: "Elongated drape and dropped-shoulder streetwear silhouettes cut from heavyweight combed cotton.",
        imageUrl: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1400&q=80",
        sortOrder: 0,
        group: "TOP"
      },
      {
        name: "Waffle Boxy Fit Full Sleeves",
        slug: "waffle-boxy-fit-full-sleeves",
        description: "Heavyweight thermal waffle-knit long sleeves with an exaggerated boxy fit.",
        imageUrl: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1400&q=80",
        sortOrder: 1,
        group: "TOP"
      },
      {
        name: "Acid Wash T-Shirts",
        slug: "acid-wash-t-shirts",
        description: "Vintage hand-treated mineral and acid wash tees with a lived-in finish.",
        imageUrl: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1400&q=80",
        sortOrder: 2,
        group: "TOP"
      }
    ];
    cache = null;
    CACHE_MS = 30 * 1e3;
    DEFAULT_DROPS = [
      { slug: "first-drop", name: "1st Drop", sortOrder: 0 },
      { slug: "second-drop", name: "2nd Drop", sortOrder: 1 },
      { slug: "third-drop", name: "3rd Drop", sortOrder: 2 }
    ];
  }
});

// src/services/bestsellers.ts
var bestsellers_exports = {};
__export(bestsellers_exports, {
  bestSellerCompare: () => bestSellerCompare,
  onSalesScoresUpdated: () => onSalesScoresUpdated,
  recomputeSalesScores: () => recomputeSalesScores,
  scheduleSalesRecompute: () => scheduleSalesRecompute,
  sortBestSellers: () => sortBestSellers,
  startSalesScoreJob: () => startSalesScoreJob
});
function onSalesScoresUpdated(fn) {
  listeners.push(fn);
}
async function recomputeSalesScores() {
  if (running) {
    again = true;
    return 0;
  }
  running = true;
  try {
    const since = new Date(Date.now() - WINDOW_DAYS * 24 * 60 * 60 * 1e3);
    const rows = await prisma.orderItem.groupBy({
      by: ["productId"],
      where: {
        order: { createdAt: { gte: since }, status: { in: COUNTED }, paymentStatus: { not: import_client2.PaymentStatus.REFUNDED } }
      },
      _sum: { quantity: true }
    });
    const want = /* @__PURE__ */ new Map();
    for (const r of rows) want.set(r.productId, Number(r._sum.quantity || 0));
    const current = await prisma.product.findMany({ select: { id: true, salesScore: true } });
    const changes = current.filter((p) => (want.get(p.id) || 0) !== p.salesScore);
    for (let i = 0; i < changes.length; i += 50) {
      const chunk = changes.slice(i, i + 50);
      await prisma.$transaction(chunk.map((p) => prisma.product.update({ where: { id: p.id }, data: { salesScore: want.get(p.id) || 0 } })));
    }
    if (changes.length) listeners.forEach((fn) => {
      try {
        fn();
      } catch {
      }
    });
    return changes.length;
  } finally {
    running = false;
    if (again) {
      again = false;
      scheduleSalesRecompute();
    }
  }
}
function scheduleSalesRecompute(delayMs = 4e3) {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    recomputeSalesScores().catch((err) => console.error("Best-seller recount failed:", err?.message || err));
  }, delayMs);
  timer.unref?.();
}
function startSalesScoreJob() {
  scheduleSalesRecompute(15e3);
  const t = setInterval(() => scheduleSalesRecompute(0), 60 * 60 * 1e3);
  t.unref?.();
}
function bestSellerCompare(a, b) {
  const pa = a.pinned ? 1 : 0;
  const pb = b.pinned ? 1 : 0;
  if (pa !== pb) return pb - pa;
  if (!pa) {
    const s = (b.salesScore || 0) - (a.salesScore || 0);
    if (s) return s;
  }
  const pos = (a.position ?? 0) - (b.position ?? 0);
  if (pos) return pos;
  return +new Date(b.createdAt || 0) - +new Date(a.createdAt || 0);
}
function sortBestSellers(list) {
  return [...list].sort(bestSellerCompare);
}
var import_client2, WINDOW_DAYS, COUNTED, timer, running, again, listeners;
var init_bestsellers = __esm({
  "src/services/bestsellers.ts"() {
    import_client2 = require("@prisma/client");
    init_db();
    WINDOW_DAYS = 30;
    COUNTED = [import_client2.OrderStatus.PAID, import_client2.OrderStatus.PROCESSING, import_client2.OrderStatus.SHIPPED, import_client2.OrderStatus.DELIVERED];
    timer = null;
    running = false;
    again = false;
    listeners = [];
  }
});

// src/services/mailer.ts
function isMailConfigured() {
  return Boolean(env.SMTP_USER && env.SMTP_PASS);
}
function getTransporter() {
  if (!transporter) {
    transporter = import_nodemailer.default.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
      pool: true,
      maxConnections: 3
    });
  }
  return transporter;
}
async function sendMail(to, subject2, html, text) {
  await getTransporter().sendMail({
    from: { name: env.MAIL_FROM_NAME, address: env.SMTP_USER },
    replyTo: "levixfashions@gmail.com",
    to,
    subject: subject2,
    html,
    text
  });
}
function brandedEmail(opts) {
  const { preheader, title, greeting, body, button, link, footnote } = opts;
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc2(title)}</title></head>
<body style="margin:0;padding:0;background:#efefef;font-family:Helvetica,Arial,sans-serif;color:#111">
<span style="display:none;max-height:0;overflow:hidden;opacity:0">${esc2(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#efefef;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff">
<tr><td style="background:#000;padding:22px 28px;text-align:center"><span style="color:#fff;font-size:26px;font-weight:900;letter-spacing:8px">LEVIX</span></td></tr>
<tr><td style="padding:32px 28px 8px">
<h1 style="margin:0 0 16px;font-size:22px;font-weight:900;text-transform:uppercase;letter-spacing:.5px">${esc2(title)}</h1>
<p style="margin:0 0 12px;font-size:15px;line-height:1.6">${esc2(greeting)}</p>
<p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#333">${esc2(body)}</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:#000"><a href="${esc2(link)}" style="display:inline-block;padding:14px 28px;color:#fff;text-decoration:none;font-size:13px;font-weight:700;letter-spacing:2px;text-transform:uppercase">${esc2(button)}</a></td></tr></table>
<p style="margin:24px 0 6px;font-size:12px;color:#666">If the button doesn't work, copy this link into your browser:</p>
<p style="margin:0 0 20px;font-size:12px;word-break:break-all"><a href="${esc2(link)}" style="color:#111">${esc2(link)}</a></p>
<p style="margin:0 0 24px;font-size:12px;color:#666;line-height:1.5">${esc2(footnote)}</p>
</td></tr>
<tr><td style="border-top:1px solid #eee;padding:18px 28px;font-size:11px;color:#888;text-align:center">LEVIX \xB7 Premium streetwear \xB7 <a href="https://thelevix.shop" style="color:#888">thelevix.shop</a></td></tr>
</table></td></tr></table></body></html>`;
  const text = `${title}

${greeting}

${body}

${button}: ${link}

${footnote}

LEVIX \xB7 thelevix.shop`;
  return { html, text };
}
var import_nodemailer, transporter, esc2;
var init_mailer = __esm({
  "src/services/mailer.ts"() {
    import_nodemailer = __toESM(require("nodemailer"), 1);
    init_env();
    transporter = null;
    esc2 = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }
});

// src/middleware/errorHandler.ts
function notFoundApi(req, res) {
  res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
}
function errorHandler(err, req, res, _next) {
  if (err instanceof import_zod3.ZodError) {
    const first = err.issues[0];
    res.status(400).json({
      error: first ? `${first.path.join(".") || "input"}: ${first.message}` : "Validation error",
      details: err.issues.map((e) => ({ field: e.path.join("."), message: e.message }))
    });
    return;
  }
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }
  if (err?.type === "entity.parse.failed") {
    res.status(400).json({ error: "Invalid JSON body" });
    return;
  }
  if (err?.type === "entity.too.large") {
    res.status(413).json({ error: "Request body too large" });
    return;
  }
  if (err instanceof import_client3.Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      const target = err.meta?.target;
      res.status(409).json({ error: `A record with this ${Array.isArray(target) ? target.join(", ") : target || "value"} already exists` });
      return;
    }
    if (err.code === "P2025") {
      res.status(404).json({ error: "The requested record was not found" });
      return;
    }
    if (err.code === "P2003") {
      res.status(400).json({ error: "This record is linked to other data and cannot be changed that way" });
      return;
    }
  }
  if (err instanceof import_client3.Prisma.PrismaClientInitializationError) {
    console.error("Database unavailable:", err.message);
    res.status(503).json({ error: "Store database is temporarily unavailable. Please try again shortly." });
    return;
  }
  console.error(`Unhandled error on ${req.method} ${req.originalUrl}:`, err);
  res.status(500).json({
    error: "Something went wrong on our side. Please try again.",
    ...process.env.NODE_ENV === "development" ? { message: err?.message } : {}
  });
}
var import_zod3, import_client3, AppError, asyncHandler;
var init_errorHandler = __esm({
  "src/middleware/errorHandler.ts"() {
    import_zod3 = require("zod");
    import_client3 = require("@prisma/client");
    AppError = class _AppError extends Error {
      statusCode;
      constructor(message, statusCode = 400) {
        super(message);
        this.statusCode = statusCode;
        Object.setPrototypeOf(this, _AppError.prototype);
      }
    };
    asyncHandler = (fn) => (req, res, next) => {
      fn(req, res, next).catch(next);
    };
  }
});

// src/services/webpushCore.ts
function generateVapidKeys() {
  const { publicKey, privateKey } = import_crypto2.default.generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const pub = publicKey.export({ format: "jwk" });
  const priv = privateKey.export({ format: "jwk" });
  const raw = Buffer.concat([Buffer.from([4]), fromB64u(pub.x), fromB64u(pub.y)]);
  return { publicKey: b64u(raw), privateKey: priv.d };
}
function vapidPrivateKeyObject(keys) {
  const raw = fromB64u(keys.publicKey);
  return import_crypto2.default.createPrivateKey({
    key: { kty: "EC", crv: "P-256", x: b64u(raw.subarray(1, 33)), y: b64u(raw.subarray(33, 65)), d: keys.privateKey },
    format: "jwk"
  });
}
function vapidAuthHeader(endpoint, keys, subject2) {
  const aud = new URL(endpoint).origin;
  const header = b64u(Buffer.from(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const claims = b64u(Buffer.from(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1e3) + 12 * 3600, sub: subject2 })));
  const data2 = `${header}.${claims}`;
  const sig = import_crypto2.default.sign("sha256", Buffer.from(data2), { key: vapidPrivateKeyObject(keys), dsaEncoding: "ieee-p1363" });
  return `vapid t=${data2}.${b64u(sig)}, k=${keys.publicKey}`;
}
function encryptPayload(target, payload, salt = import_crypto2.default.randomBytes(16), ecdh) {
  const uaPublic = fromB64u(target.p256dh);
  const authSecret = fromB64u(target.auth);
  const local = ecdh || import_crypto2.default.createECDH("prime256v1");
  if (!ecdh) local.generateKeys();
  const asPublic = local.getPublicKey();
  const shared = local.computeSecret(uaPublic);
  const prkKey = hmac(authSecret, shared);
  const keyInfo = Buffer.concat([Buffer.from("WebPush: info\0"), uaPublic, asPublic, Buffer.from([1])]);
  const ikm = hmac(prkKey, keyInfo);
  const prk = hmac(salt, ikm);
  const cek = hmac(prk, Buffer.concat([Buffer.from("Content-Encoding: aes128gcm\0"), Buffer.from([1])])).subarray(0, 16);
  const nonce = hmac(prk, Buffer.concat([Buffer.from("Content-Encoding: nonce\0"), Buffer.from([1])])).subarray(0, 12);
  const cipher = import_crypto2.default.createCipheriv("aes-128-gcm", cek, nonce);
  const body = Buffer.concat([cipher.update(Buffer.concat([payload, Buffer.from([2])])), cipher.final(), cipher.getAuthTag()]);
  const rs2 = Buffer.alloc(4);
  rs2.writeUInt32BE(4096);
  return Buffer.concat([salt, rs2, Buffer.from([asPublic.length]), asPublic, body]);
}
async function sendPush(target, payload, keys, subject2, opts = {}) {
  const body = encryptPayload(target, Buffer.from(JSON.stringify(payload)));
  const headers = {
    Authorization: vapidAuthHeader(target.endpoint, keys, subject2),
    "Content-Encoding": "aes128gcm",
    "Content-Type": "application/octet-stream",
    TTL: String(opts.ttl ?? 4 * 24 * 3600),
    Urgency: opts.urgency || "normal"
  };
  if (opts.topic) headers.Topic = opts.topic.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32);
  const ctrl = new AbortController();
  const timer2 = setTimeout(() => ctrl.abort(), 1e4);
  try {
    const res = await fetch(target.endpoint, { method: "POST", headers, body, signal: ctrl.signal });
    return { ok: res.status >= 200 && res.status < 300, status: res.status, gone: res.status === 404 || res.status === 410 };
  } catch {
    return { ok: false, status: 0, gone: false };
  } finally {
    clearTimeout(timer2);
  }
}
var import_crypto2, b64u, fromB64u, hmac;
var init_webpushCore = __esm({
  "src/services/webpushCore.ts"() {
    import_crypto2 = __toESM(require("crypto"), 1);
    b64u = (buf) => buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    fromB64u = (s) => Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64");
    hmac = (key, data2) => import_crypto2.default.createHmac("sha256", key).update(data2).digest();
  }
});

// src/services/push.ts
var push_exports = {};
__export(push_exports, {
  getVapidKeys: () => getVapidKeys,
  notifyOrderPush: () => notifyOrderPush,
  pushToAll: () => pushToAll,
  pushToUser: () => pushToUser
});
async function getVapidKeys() {
  if (keysCache) return keysCache;
  const row = await prisma.storeSetting.findUnique({ where: { id: "default" }, select: { vapidKeys: true } });
  if (row?.vapidKeys) {
    try {
      const k = JSON.parse(row.vapidKeys);
      if (k?.publicKey && k?.privateKey) return keysCache = k;
    } catch {
    }
  }
  const fresh = generateVapidKeys();
  await prisma.storeSetting.updateMany({ where: { id: "default", vapidKeys: null }, data: { vapidKeys: JSON.stringify(fresh) } });
  const again2 = await prisma.storeSetting.findUnique({ where: { id: "default" }, select: { vapidKeys: true } });
  keysCache = again2?.vapidKeys ? JSON.parse(again2.vapidKeys) : fresh;
  return keysCache;
}
function subject() {
  const list = Array.isArray(env.ADMIN_EMAILS) ? env.ADMIN_EMAILS : String(env.ADMIN_EMAILS || "").split(",");
  const email = list[0]?.trim() || "levixfashions@gmail.com";
  return `mailto:${email}`;
}
function siteUrl(path4) {
  const base = (env.FRONTEND_URL || "https://thelevix.shop").replace(/\/+$/, "");
  if (!path4) return base + "/";
  if (/^https?:\/\//i.test(path4)) return path4;
  return base + (path4.startsWith("/") ? path4 : `/${path4}`);
}
function absImage(u) {
  if (!u) return void 0;
  const clean2 = u.split("#")[0];
  return /^https?:\/\//i.test(clean2) ? clean2 : siteUrl(clean2);
}
async function deliver(subs, msg, urgency = "normal") {
  const keys = await getVapidKeys();
  const payload = {
    title: msg.title.slice(0, 80),
    body: msg.body.slice(0, 240),
    url: siteUrl(msg.url),
    image: absImage(msg.image),
    tag: msg.tag
  };
  let sent = 0;
  let failed = 0;
  const gone = [];
  const okIds = [];
  const failIds = [];
  const failStatus = /* @__PURE__ */ new Map();
  for (let i = 0; i < subs.length; i += 25) {
    const batch = subs.slice(i, i + 25);
    const results = await Promise.all(batch.map((s) => sendPush(s, payload, keys, subject(), { urgency, topic: msg.tag })));
    results.forEach((r, j) => {
      if (r.ok) {
        sent++;
        okIds.push(batch[j].id);
      } else {
        failed++;
        if (r.gone) gone.push(batch[j].id);
        else {
          failIds.push(batch[j].id);
          failStatus.set(r.status, [...failStatus.get(r.status) || [], batch[j].id]);
        }
      }
    });
  }
  if (gone.length) await prisma.pushSubscription.deleteMany({ where: { id: { in: gone } } });
  if (okIds.length) await prisma.pushSubscription.updateMany({ where: { id: { in: okIds } }, data: { failCount: 0, lastStatus: 201, lastSentAt: /* @__PURE__ */ new Date() } });
  if (failIds.length) {
    for (const [status, ids] of failStatus) {
      await prisma.pushSubscription.updateMany({ where: { id: { in: ids } }, data: { failCount: { increment: 1 }, lastStatus: status } });
    }
    await prisma.pushSubscription.deleteMany({ where: { failCount: { gte: 5 } } });
  }
  return { sent, failed, removed: gone.length };
}
async function pushToAll(msg) {
  const subs = await prisma.pushSubscription.findMany({ select: SUB_SELECT, take: 5e4 });
  return { target: subs.length, ...await deliver(subs, msg) };
}
async function pushToUser(userId, msg) {
  const subs = await prisma.pushSubscription.findMany({ where: { userId }, select: SUB_SELECT, take: 20 });
  if (!subs.length) return { target: 0, sent: 0, failed: 0, removed: 0 };
  return { target: subs.length, ...await deliver(subs, msg, "high") };
}
function notifyOrderPush(orderId, kind) {
  (async () => {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: { userId: true, orderNumber: true, courier: true, trackingNumber: true, refundAmountPaise: true, totalPaise: true }
    });
    if (!order?.userId) return;
    const msgs = {
      confirmed: { title: "Order confirmed \u2705", body: `Thanks for shopping with LEVIX! Order ${order.orderNumber} is confirmed and will be packed soon.`, url: "/account/orders", tag: `order-${order.orderNumber}` },
      shipped: {
        title: "Your LEVIX order is on the way \u{1F69A}",
        body: `Order ${order.orderNumber} has shipped${order.courier ? ` with ${order.courier}` : ""}${order.trackingNumber ? ` \xB7 Tracking ${order.trackingNumber}` : ""}.`,
        url: "/account/orders",
        tag: `order-${order.orderNumber}`
      },
      delivered: { title: "Delivered \u{1F4E6}", body: `Order ${order.orderNumber} has been delivered. Enjoy your LEVIX fit!`, url: "/account/orders", tag: `order-${order.orderNumber}` },
      refund_started: {
        title: "Refund started \u{1F4B8}",
        body: `Your refund of \u20B9${Math.round((order.refundAmountPaise || order.totalPaise) / 100).toLocaleString("en-IN")} for order ${order.orderNumber} is on its way to your original payment method (about 5\u20137 working days).`,
        url: "/account/orders",
        tag: `order-${order.orderNumber}`
      },
      refunded: {
        title: "Refund completed \u2705",
        body: `\u20B9${Math.round((order.refundAmountPaise || order.totalPaise) / 100).toLocaleString("en-IN")} for order ${order.orderNumber} has been sent back to your original payment method.`,
        url: "/account/orders",
        tag: `order-${order.orderNumber}`
      }
    };
    await pushToUser(order.userId, msgs[kind]);
  })().catch((err) => console.error("Order push failed:", err?.message || err));
}
var keysCache, SUB_SELECT;
var init_push = __esm({
  "src/services/push.ts"() {
    init_db();
    init_env();
    init_webpushCore();
    keysCache = null;
    SUB_SELECT = { id: true, endpoint: true, p256dh: true, auth: true };
  }
});

// src/services/orderEmails.ts
var orderEmails_exports = {};
__export(orderEmails_exports, {
  sendOrderEmails: () => sendOrderEmails
});
async function sendOrderEmails(orderId) {
  if (!isMailConfigured()) return;
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) return;
  const settings = await getSettings();
  const SITE3 = env.FRONTEND_URL || "https://thelevix.shop";
  const link = `${SITE3}/order-success/${encodeURIComponent(order.orderNumber)}${order.accessKey ? `?key=${encodeURIComponent(order.accessKey)}` : ""}`;
  const cod = order.paymentMethod === "COD";
  const rows = order.items.map(
    (i) => `<tr><td style="padding:8px 0;font-size:14px;border-bottom:1px solid #eee">${esc3(i.productName)}<br><span style="color:#777;font-size:12px">${esc3([i.color, i.size].filter(Boolean).join(" / "))} \xD7 ${i.quantity}</span></td><td style="padding:8px 0;font-size:14px;text-align:right;border-bottom:1px solid #eee">${rs(i.subtotalPaise)}</td></tr>`
  ).join("");
  const totals = `
<tr><td style="padding:6px 0;color:#555">Subtotal</td><td style="padding:6px 0;text-align:right">${rs(order.subtotalPaise)}</td></tr>
${order.discountPaise ? `<tr><td style="padding:6px 0;color:#555">Discount${order.couponCode ? ` (${esc3(order.couponCode)})` : ""}</td><td style="padding:6px 0;text-align:right">\u2212${rs(order.discountPaise)}</td></tr>` : ""}
<tr><td style="padding:6px 0;color:#555">Delivery</td><td style="padding:6px 0;text-align:right">${order.shippingPaise ? rs(order.shippingPaise) : "FREE"}</td></tr>
${order.codFeePaise ? `<tr><td style="padding:6px 0;color:#555">COD fee</td><td style="padding:6px 0;text-align:right">${rs(order.codFeePaise)}</td></tr>` : ""}
<tr><td style="padding:10px 0;font-weight:900;font-size:16px">${cod ? "To pay on delivery" : "Total paid"}</td><td style="padding:10px 0;text-align:right;font-weight:900;font-size:16px">${rs(order.totalPaise)}</td></tr>`;
  const address = esc3(formatAddress(order.shippingAddressSnapshot));
  const wrap = (title, intro, button) => `<!doctype html><html><body style="margin:0;background:#efefef;font-family:Helvetica,Arial,sans-serif;color:#111">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff">
<tr><td style="background:#000;padding:20px;text-align:center"><span style="color:#fff;font-size:24px;font-weight:900;letter-spacing:8px">LEVIX</span></td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 6px;font-size:20px;text-transform:uppercase">${esc3(title)}</h1>
<p style="margin:0 0 18px;font-size:14px;color:#444;line-height:1.6">${intro}</p>
<p style="margin:0 0 4px;font-size:12px;color:#777;text-transform:uppercase;letter-spacing:1px">Order ${esc3(order.orderNumber)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:6px;font-size:14px">${totals}</table>
<p style="margin:18px 0 4px;font-size:12px;color:#777;text-transform:uppercase;letter-spacing:1px">Delivering to</p>
<p style="margin:0 0 22px;font-size:14px;line-height:1.5">${address}</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:#000"><a href="${esc3(button === "admin" ? `${SITE3}/admin/orders` : link)}" style="display:inline-block;padding:13px 26px;color:#fff;text-decoration:none;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase">${button === "admin" ? "Open in admin" : "View your order"}</a></td></tr></table>
</td></tr>
<tr><td style="border-top:1px solid #eee;padding:16px 28px;font-size:11px;color:#888;text-align:center">LEVIX \xB7 <a href="${SITE3}" style="color:#888">thelevix.shop</a> \xB7 Damaged item? Reply within 48 hours of delivery with photos and an unboxing video.</td></tr>
</table></td></tr></table></body></html>`;
  const name = (order.customerName || "").trim().split(" ")[0] || "there";
  const customerHtml = wrap(
    cod ? "Order placed" : "Order confirmed",
    `Hi ${esc3(name)}, thank you for shopping with LEVIX! ${cod ? "Your Cash on Delivery order is confirmed." : "We have received your payment."} We pack and dispatch within 2\u20135 business days and will share tracking as soon as it ships.`,
    "customer"
  );
  const text = `Order ${order.orderNumber} \u2014 ${cod ? "to pay on delivery" : "paid"} ${rs(order.totalPaise)}
${order.items.map((i) => `${i.productName} ${[i.color, i.size].filter(Boolean).join("/")} x${i.quantity}`).join("\n")}
Delivering to: ${formatAddress(order.shippingAddressSnapshot)}
View: ${link}`;
  const jobs = [
    sendMail(order.customerEmail, `${cod ? "Order placed" : "Order confirmed"} \u2014 ${order.orderNumber} | LEVIX`, customerHtml, text)
  ];
  const owner = settings.supportEmail || env.ADMIN_EMAILS[0];
  if (owner) {
    const adminHtml = wrap(
      `New order \u2014 ${rs(order.totalPaise)}`,
      `${esc3(order.customerName)} \xB7 ${esc3(order.customerEmail)} \xB7 ${esc3(order.customerPhone || "")}<br>${cod ? "<b>Cash on Delivery</b>" : "<b>Paid online</b>"}`,
      "admin"
    );
    jobs.push(sendMail(owner, `\u{1F6CD} New order ${order.orderNumber} \u2014 ${rs(order.totalPaise)}${cod ? " (COD)" : ""}`, adminHtml, text));
  }
  const results = await Promise.allSettled(jobs);
  results.forEach((r) => r.status === "rejected" && console.error("Order email failed:", r.reason?.message));
}
var esc3, rs;
var init_orderEmails = __esm({
  "src/services/orderEmails.ts"() {
    init_db();
    init_env();
    init_mailer();
    init_store();
    init_orders();
    esc3 = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    rs = (p) => `\u20B9${Math.round(p / 100).toLocaleString("en-IN")}`;
  }
});

// src/services/orders.ts
function randomCode(length) {
  const bytes = import_crypto3.default.randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}
function generateOrderNumber() {
  const d = /* @__PURE__ */ new Date();
  const ist = new Date(d.getTime() + 5.5 * 60 * 60 * 1e3);
  const ymd = ist.toISOString().slice(2, 10).replace(/-/g, "");
  return `LVX-${ymd}-${randomCode(6)}`;
}
function generateAccessKey() {
  return import_crypto3.default.randomBytes(24).toString("base64url");
}
function safeEqual(a, b) {
  if (!a || !b) return false;
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && import_crypto3.default.timingSafeEqual(ab, bb);
}
async function claimCoupon(tx, code) {
  const changed = await tx.$executeRaw`UPDATE \`Coupon\` SET \`usedCount\` = \`usedCount\` + 1 WHERE \`code\` = ${code} AND (\`maxUses\` IS NULL OR \`usedCount\` < \`maxUses\`)`;
  return changed > 0;
}
async function evaluateCoupon(rawCode, subtotalPaise) {
  const code = rawCode.trim().toUpperCase();
  if (!code) throw new AppError("Enter a coupon code", 400);
  const coupon = await prisma.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.isActive) throw new AppError("This coupon code is not valid", 400);
  if (coupon.validUntil && coupon.validUntil.getTime() < Date.now()) {
    throw new AppError("This coupon has expired", 400);
  }
  if (coupon.maxUses !== null && coupon.maxUses !== void 0 && coupon.usedCount >= coupon.maxUses) {
    throw new AppError("This coupon has reached its usage limit", 400);
  }
  if (subtotalPaise < coupon.minOrderPaise) {
    throw new AppError(
      `Add items worth Rs. ${Math.ceil((coupon.minOrderPaise - subtotalPaise) / 100).toLocaleString("en-IN")} more to use ${code}`,
      400
    );
  }
  let discountPaise = coupon.discountType === import_client5.DiscountType.PERCENTAGE ? Math.round(subtotalPaise * Math.min(100, coupon.discountValue) / 100) : coupon.discountValue;
  const cap = coupon.discountType === import_client5.DiscountType.PERCENTAGE && coupon.maxDiscountPaise && coupon.maxDiscountPaise > 0 ? coupon.maxDiscountPaise : null;
  if (cap) discountPaise = Math.min(discountPaise, cap);
  discountPaise = Math.max(0, Math.min(discountPaise, subtotalPaise));
  const description = coupon.discountType === import_client5.DiscountType.PERCENTAGE ? `${coupon.discountValue}% off${cap ? ` (up to Rs. ${(cap / 100).toLocaleString("en-IN")})` : ""}` : `Rs. ${(coupon.discountValue / 100).toLocaleString("en-IN")} off`;
  return { code, discountPaise, description };
}
async function markOrderPaid(orderId, info) {
  const done = await markOrderPaidTx(orderId, info);
  if (done) notifyOrder(orderId);
  return done;
}
function notifyOrder(orderId) {
  Promise.resolve().then(() => (init_bestsellers(), bestsellers_exports)).then((m) => m.scheduleSalesRecompute()).catch(() => {
  });
  Promise.resolve().then(() => (init_push(), push_exports)).then((m) => m.notifyOrderPush(orderId, "confirmed")).catch(() => {
  });
  Promise.resolve().then(() => (init_orderEmails(), orderEmails_exports)).then((m) => m.sendOrderEmails(orderId)).catch((err) => console.error("Order email error:", err?.message || err));
}
async function markOrderPaidTx(orderId, info) {
  return prisma.$transaction(
    async (tx) => {
      const transition = await tx.order.updateMany({
        where: { id: orderId, paymentStatus: { not: import_client5.PaymentStatus.PAID } },
        data: {
          status: import_client5.OrderStatus.PAID,
          paymentStatus: import_client5.PaymentStatus.PAID,
          paidAt: /* @__PURE__ */ new Date(),
          stockDeducted: true
        }
      });
      if (transition.count === 0) return false;
      const order = await tx.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: true } });
      await tx.payment.upsert({
        where: { orderId },
        update: {
          status: import_client5.PaymentStatus.PAID,
          razorpayOrderId: info.razorpayOrderId,
          razorpayPaymentId: info.razorpayPaymentId,
          razorpaySignature: info.razorpaySignature ?? void 0,
          ...info.rawPayload ? { rawPayload: info.rawPayload } : {}
        },
        create: {
          orderId,
          amountPaise: info.amountPaise ?? order.totalPaise,
          razorpayOrderId: info.razorpayOrderId,
          razorpayPaymentId: info.razorpayPaymentId,
          razorpaySignature: info.razorpaySignature ?? null,
          status: import_client5.PaymentStatus.PAID,
          ...info.rawPayload ? { rawPayload: info.rawPayload } : {}
        }
      });
      const oversold = [];
      for (const item of order.items) {
        if (!item.variantId) continue;
        const dec = await tx.productVariant.updateMany({
          where: { id: item.variantId, stockQuantity: { gte: item.quantity } },
          data: { stockQuantity: { decrement: item.quantity } }
        });
        if (dec.count === 0) {
          await tx.productVariant.updateMany({ where: { id: item.variantId }, data: { stockQuantity: 0 } });
          oversold.push(`${item.productName} (${[item.color, item.size].filter(Boolean).join(" / ")}) x${item.quantity}`);
        }
      }
      if (oversold.length) {
        console.warn(`\u26A0\uFE0F Order ${order.orderNumber} paid but stock was short for: ${oversold.join(", ")}`);
        await tx.order.update({
          where: { id: orderId },
          data: {
            adminNotes: `${order.adminNotes ? order.adminNotes + "\n" : ""}\u26A0\uFE0F Stock was short when payment completed: ${oversold.join(", ")}`
          }
        });
      }
      if (order.couponCode) {
        const claimed = await claimCoupon(tx, order.couponCode);
        if (!claimed) console.warn(`\u26A0\uFE0F Order ${order.orderNumber} paid with coupon ${order.couponCode} after it reached its usage limit`);
      }
      if (order.cartId) {
        await tx.cartItem.deleteMany({ where: { cartId: order.cartId } });
      }
      return true;
    },
    { timeout: 2e4, maxWait: 1e4 }
  );
}
function formatAddress(snapshot) {
  if (!snapshot || typeof snapshot !== "object") return "";
  return [snapshot.fullName, snapshot.line1, snapshot.line2, snapshot.city, snapshot.state, snapshot.postalCode, snapshot.country].filter(Boolean).join(", ");
}
var import_crypto3, import_client5, ALPHABET;
var init_orders = __esm({
  "src/services/orders.ts"() {
    import_crypto3 = __toESM(require("crypto"), 1);
    import_client5 = require("@prisma/client");
    init_db();
    init_errorHandler();
    ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  }
});

// src/server.ts
var server_exports = {};
__export(server_exports, {
  app: () => app,
  default: () => server_default,
  serverInstance: () => serverInstance
});
module.exports = __toCommonJS(server_exports);

// src/app.ts
var import_express12 = __toESM(require("express"), 1);
var import_cors = __toESM(require("cors"), 1);
var import_helmet = __toESM(require("helmet"), 1);
var import_compression = __toESM(require("compression"), 1);
var import_path2 = __toESM(require("path"), 1);
var import_fs4 = __toESM(require("fs"), 1);
init_env();
init_db();

// src/middleware/rateLimiter.ts
var import_express_rate_limit = __toESM(require("express-rate-limit"), 1);
var apiRateLimiter = (0, import_express_rate_limit.default)({
  windowMs: 15 * 60 * 1e3,
  max: 900,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please wait a few minutes and try again." }
});
var authRateLimiter = (0, import_express_rate_limit.default)({
  windowMs: 15 * 60 * 1e3,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many account requests. Please try again later." }
});
var checkoutRateLimiter = (0, import_express_rate_limit.default)({
  windowMs: 10 * 60 * 1e3,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many checkout attempts. Please wait a few minutes." }
});

// src/services/live.ts
var clients = /* @__PURE__ */ new Set();
var MAX_CLIENTS = 5e3;
var nextId = 1;
var version = Date.now();
var pending = null;
var pendingScopes = /* @__PURE__ */ new Set();
function send(res, event, data2) {
  res.write(`event: ${event}
data: ${JSON.stringify(data2)}

`);
  res.flush?.();
}
function liveStream(req, res) {
  if (clients.size >= MAX_CLIENTS) {
    res.status(503).json({ error: "busy" });
    return;
  }
  res.status(200);
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();
  req.socket.setTimeout(0);
  req.socket.setNoDelay(true);
  req.socket.setKeepAlive(true);
  res.write("retry: 3000\n\n");
  const client = { res, id: nextId++ };
  clients.add(client);
  send(res, "hello", { v: version });
  const ping = setInterval(() => {
    res.write(`: ping ${Date.now()}

`);
    res.flush?.();
  }, 2e4);
  const close = () => {
    clearInterval(ping);
    clients.delete(client);
  };
  req.on("close", close);
  res.on("error", close);
}
function liveVersion(_req, res) {
  res.set("Cache-Control", "no-store");
  res.json({ v: version });
}
function broadcastChange(scope = "all") {
  version = Date.now();
  pendingScopes.add(scope);
  if (pending) return;
  pending = setTimeout(() => {
    const scopes = [...pendingScopes];
    pendingScopes = /* @__PURE__ */ new Set();
    pending = null;
    for (const c of clients) {
      try {
        send(c.res, "change", { v: version, scopes });
      } catch {
        clients.delete(c);
      }
    }
  }, 60);
}

// src/config/razorpay.ts
var import_razorpay = __toESM(require("razorpay"), 1);
var import_crypto = __toESM(require("crypto"), 1);
init_env();
var instance = null;
function isRazorpayConfigured() {
  return Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);
}
function getRazorpay() {
  if (!isRazorpayConfigured()) {
    throw new Error("Razorpay keys are not configured");
  }
  if (!instance) {
    instance = new import_razorpay.default({ key_id: env.RAZORPAY_KEY_ID, key_secret: env.RAZORPAY_KEY_SECRET });
  }
  return instance;
}
function razorpayMode() {
  const id = env.RAZORPAY_KEY_ID;
  if (!id) return "missing";
  if (/^rzp_test_[A-Za-z0-9]+$/.test(id)) return "test";
  if (/^rzp_live_[A-Za-z0-9]+$/.test(id)) return "live";
  return "invalid";
}
var check = null;
async function razorpayKeyCheck() {
  if (!isRazorpayConfigured()) return "missing";
  if (check && Date.now() - check.at < 10 * 60 * 1e3) return check.result;
  let result = "ok";
  try {
    await Promise.race([
      getRazorpay().orders.all({ count: 1 }),
      new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 6e3))
    ]);
  } catch (err) {
    const code = err?.statusCode || err?.error?.code;
    result = code === 401 || /auth/i.test(String(err?.error?.description || err?.message || "")) ? "keys-rejected" : "unreachable";
  }
  check = { at: Date.now(), result };
  return result;
}
function safeEqualHex(a, b) {
  try {
    const ab = Buffer.from(a, "hex");
    const bb = Buffer.from(b, "hex");
    if (ab.length === 0 || ab.length !== bb.length) return false;
    return import_crypto.default.timingSafeEqual(ab, bb);
  } catch {
    return false;
  }
}
function verifyPaymentSignature(orderId, paymentId, signature) {
  if (!env.RAZORPAY_KEY_SECRET) return false;
  const expected = import_crypto.default.createHmac("sha256", env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest("hex");
  return safeEqualHex(expected, signature);
}
function verifyWebhookSignature(rawBody, signature) {
  if (!env.RAZORPAY_WEBHOOK_SECRET) return false;
  const expected = import_crypto.default.createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET).update(rawBody).digest("hex");
  return safeEqualHex(expected, signature);
}

// src/services/seo.ts
var import_fs = __toESM(require("fs"), 1);
init_db();
init_env();
init_store();

// src/utils/serialize.ts
var SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL", "3XL", "4XL"];
function sizeRank(size) {
  const idx = SIZE_ORDER.indexOf(size.toUpperCase());
  if (idx !== -1) return idx;
  const n = Number(size);
  return Number.isFinite(n) ? 100 + n : 1e3;
}
function sortVariants(variants = []) {
  const colorOrder = /* @__PURE__ */ new Map();
  [...variants].sort((a, b) => a.createdAt && b.createdAt ? +a.createdAt - +b.createdAt : 0).forEach((v) => {
    const k = (v.color || "").toLowerCase();
    if (!colorOrder.has(k)) colorOrder.set(k, colorOrder.size);
  });
  return [...variants].sort(
    (a, b) => (colorOrder.get((a.color || "").toLowerCase()) ?? 0) - (colorOrder.get((b.color || "").toLowerCase()) ?? 0) || sizeRank(a.size) - sizeRank(b.size)
  );
}
function genderFilter(value) {
  const v = String(value || "").toLowerCase();
  if (v === "men") return { gender: { in: ["MEN", "UNISEX"] } };
  if (v === "women") return { gender: { in: ["WOMEN", "UNISEX"] } };
  return null;
}
function serializeProduct(p) {
  if (!p) return p;
  return {
    ...p,
    images: [...p.images || []].sort((a, b) => a.sortOrder - b.sortOrder),
    variants: sortVariants(p.variants || [])
  };
}
function slugify(value) {
  return value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120);
}
var productListInclude = {
  category: { select: { id: true, name: true, slug: true } },
  images: { orderBy: { sortOrder: "asc" }, take: 8 },
  variants: {
    select: { id: true, productId: true, size: true, color: true, colorHex: true, sku: true, stockQuantity: true, priceDelta: true, createdAt: true }
  }
};
var productFullInclude = {
  category: true,
  images: { orderBy: { sortOrder: "asc" } },
  variants: true
};

// src/services/seo.ts
init_bestsellers();
var SITE = () => (env.FRONTEND_URL || "https://thelevix.shop").replace(/\/+$/, "");
var esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
var clip = (s, n) => {
  const t = String(s || "").replace(/\s+/g, " ").trim();
  return t.length <= n ? t : t.slice(0, n - 1).replace(/\s+\S*$/, "") + "\u2026";
};
var abs = (u) => {
  if (!u) return "";
  const clean2 = u.split("#")[0];
  return /^https?:\/\//i.test(clean2) ? clean2 : `${SITE()}${clean2.startsWith("/") ? "" : "/"}${clean2}`;
};
var inr = (paise) => (paise / 100).toFixed(2);
var PRIVATE = /^\/(admin|account|checkout|cart|login|register|forgot-password|order-success|wishlist)(\/|$)/;
var POLICY_TITLES = {
  "terms-of-service": ["Terms & Conditions", "Terms and conditions for shopping at LEVIX \u2014 orders, pricing, payments, delivery and your rights."],
  "refund-policy": ["Returns, Refunds & Cancellation", "LEVIX returns policy: replacements or refunds for damaged, defective or wrong items reported within 48 hours of delivery."],
  "shipping-policy": ["Shipping & Delivery", "Free delivery on every LEVIX order across India. Orders are dispatched within 2\u20135 business days with tracking."],
  "privacy-policy": ["Privacy Policy", "How LEVIX collects, uses and protects your personal data, in line with India\u2019s DPDP Act 2023."],
  contact: ["Contact & FAQ", "Contact LEVIX \u2014 support email, WhatsApp, grievance officer and answers to common questions."]
};
function breadcrumb(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: url }))
  };
}
function productLinks(products) {
  return `<ul>${products.map((p) => `<li><a href="/products/${esc(p.slug)}">${esc(p.name)}</a> \u2014 \u20B9${Math.round(p.basePrice / 100)}</li>`).join("")}</ul>`;
}
async function build(pathname) {
  const site = SITE();
  const settings = await getSettings();
  const brand = "LEVIX";
  const defaultTitle = "LEVIX | Premium Streetwear \u2014 Overlength, Waffle & Acid Wash Tees";
  const defaultDesc = clip(
    settings.seoText?.trim() || "LEVIX \u2014 premium heavyweight streetwear from India. Overlength tees, waffle boxy full sleeves and acid wash tees. Free delivery on every order.",
    160
  );
  const defaultImage = abs(settings.heroDesktopImage) || `${site}/hero_desktop.jpg`;
  const base = {
    status: 200,
    title: defaultTitle,
    description: defaultDesc,
    canonical: `${site}${pathname === "/" ? "/" : pathname.replace(/\/+$/, "")}`,
    image: defaultImage,
    type: "website",
    jsonLd: [],
    noscript: ""
  };
  if (PRIVATE.test(pathname)) return { ...base, noindex: true, title: `${brand}` };
  if (pathname === "/") {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      orderBy: [{ position: "asc" }, { createdAt: "desc" }],
      take: 24,
      select: { name: true, slug: true, basePrice: true }
    });
    const insta = settings.instagramHandle ? `https://www.instagram.com/${settings.instagramHandle.replace(/^@/, "")}/` : null;
    return {
      ...base,
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "Organization",
          name: brand,
          legalName: settings.legalName || brand,
          url: site,
          logo: `${site}/icons/icon-512.png`,
          ...insta ? { sameAs: [insta] } : {},
          contactPoint: [
            {
              "@type": "ContactPoint",
              contactType: "customer support",
              email: settings.supportEmail || void 0,
              telephone: settings.supportPhone || void 0,
              areaServed: "IN",
              availableLanguage: ["en", "hi"]
            }
          ]
        },
        {
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: brand,
          url: site,
          potentialAction: {
            "@type": "SearchAction",
            target: { "@type": "EntryPoint", urlTemplate: `${site}/search?q={search_term_string}` },
            "query-input": "required name=search_term_string"
          }
        }
      ],
      noscript: `<h1>${esc(defaultTitle)}</h1><p>${esc(defaultDesc)}</p>${productLinks(products)}`
    };
  }
  const pm = pathname.match(/^\/products\/([^/]+)\/?$/);
  if (pm) {
    const slug = decodeURIComponent(pm[1]);
    const p = await prisma.product.findUnique({
      where: { slug },
      include: { category: true, images: { orderBy: { sortOrder: "asc" } }, variants: true }
    });
    if (!p || !p.isActive) {
      return { ...base, status: 404, noindex: true, title: `Product not found | ${brand}`, description: "This product is no longer available." };
    }
    const url = `${site}/products/${p.slug}`;
    const images = p.images.map((i) => abs(i.url)).filter(Boolean);
    const inStock = p.variants.some((v) => v.stockQuantity > 0);
    const sizes = [...new Set(p.variants.map((v) => v.size))];
    const colours = [...new Set(p.variants.map((v) => v.color).filter(Boolean))];
    const price = inr(p.basePrice);
    const desc = clip(`${p.name} \u2014 \u20B9${Math.round(p.basePrice / 100)}${p.comparePrice && p.comparePrice > p.basePrice ? ` (MRP \u20B9${Math.round(p.comparePrice / 100)})` : ""}. ${p.description}`, 160);
    const offer = {
      "@type": "Offer",
      url,
      priceCurrency: "INR",
      price,
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: brand },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: "0", currency: "INR" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: { "@type": "QuantitativeValue", minValue: 2, maxValue: 5, unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue", minValue: 3, maxValue: 7, unitCode: "DAY" }
        }
      }
    };
    if (p.comparePrice && p.comparePrice > p.basePrice) {
      offer.priceSpecification = [
        { "@type": "UnitPriceSpecification", price, priceCurrency: "INR" },
        { "@type": "UnitPriceSpecification", priceType: "https://schema.org/StrikethroughPrice", price: inr(p.comparePrice), priceCurrency: "INR" }
      ];
    }
    const crumbs = [["Home", `${site}/`]];
    if (p.category) crumbs.push([p.category.name, `${site}/collections/${p.category.slug}`]);
    crumbs.push([p.name, url]);
    return {
      ...base,
      title: `${p.name} | ${brand}`,
      description: desc,
      canonical: url,
      image: images[0] || defaultImage,
      type: "product",
      extraMeta: `<meta property="product:price:amount" content="${price}" /><meta property="product:price:currency" content="INR" /><meta property="product:availability" content="${inStock ? "in stock" : "out of stock"}" /><meta property="product:brand" content="${brand}" />`,
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "Product",
          name: p.name,
          description: clip(p.description, 5e3),
          image: images,
          sku: p.variants[0]?.sku || p.slug,
          brand: { "@type": "Brand", name: brand },
          ...p.category ? { category: p.category.name } : {},
          ...colours.length ? { color: colours.join(", ") } : {},
          size: sizes.join(", "),
          audience: { "@type": "PeopleAudience", suggestedGender: p.gender === "MEN" ? "male" : p.gender === "WOMEN" ? "female" : "unisex" },
          offers: offer
        },
        breadcrumb(crumbs)
      ],
      noscript: `<h1>${esc(p.name)}</h1><p>\u20B9${Math.round(p.basePrice / 100)}${p.comparePrice && p.comparePrice > p.basePrice ? ` <s>\u20B9${Math.round(p.comparePrice / 100)}</s>` : ""} \xB7 ${inStock ? "In stock" : "Sold out"} \xB7 Sizes ${esc(sizes.join(", "))}</p><p>${esc(p.description)}</p>${images.slice(0, 4).map((src) => `<img src="${esc(src)}" alt="${esc(p.name)}" />`).join("")}`
    };
  }
  if (pathname === "/collections" || pathname === "/collections/") {
    return { ...base, title: `Collections | ${brand}`, description: clip("Shop every LEVIX collection and category \u2014 overlength tees, waffle boxy full sleeves, acid wash tees and limited drops.", 160) };
  }
  const cm = pathname.match(/^\/collections\/([^/]+)\/?$/);
  if (cm) {
    const slug = decodeURIComponent(cm[1]);
    let name = "";
    let description = "";
    let image = "";
    let products = [];
    const sel = { name: true, slug: true, basePrice: true };
    if (slug === "all-products" || slug === "new-in") {
      name = slug === "new-in" ? "New Arrivals" : "All Products";
      products = await prisma.product.findMany({ where: { isActive: true }, orderBy: slug === "new-in" ? { createdAt: "desc" } : [{ position: "asc" }, { createdAt: "desc" }], take: 60, select: sel });
    } else if (slug === "men" || slug === "women") {
      name = slug === "men" ? "Men" : "Women";
      image = abs(slug === "men" ? settings.menCoverImage : settings.womenCoverImage);
      products = await prisma.product.findMany({ where: { isActive: true, ...genderFilter(slug) }, orderBy: [{ position: "asc" }, { createdAt: "desc" }], take: 60, select: sel });
      description = `Shop LEVIX streetwear for ${name.toLowerCase()} \u2014 overlength tees, waffle full sleeves and acid wash tees. Free delivery across India.`;
    } else {
      const col = await prisma.collection.findUnique({
        where: { slug },
        include: { products: { orderBy: { sortOrder: "asc" }, where: { product: { isActive: true } }, take: 60, include: { product: { select: sel } } } }
      });
      if (col && col.isActive) {
        name = col.name;
        description = col.description || "";
        image = abs(col.bannerImageUrl);
        products = col.products.map((cp) => cp.product);
      } else {
        const cat = await prisma.category.findUnique({ where: { slug } });
        if (!cat) return { ...base, status: 404, noindex: true, title: `Not found | ${brand}`, description: "This collection does not exist." };
        name = cat.name;
        description = cat.description || "";
        image = abs(cat.imageUrl);
        const rows = await prisma.product.findMany({ where: { isActive: true, categoryId: cat.id }, orderBy: [{ position: "asc" }, { createdAt: "desc" }], take: 60, select: { ...sel, pinned: true, salesScore: true, position: true, createdAt: true } });
        products = cat.autoSort ? sortBestSellers(rows) : rows;
      }
    }
    const url = `${site}/collections/${slug}`;
    const desc = clip(description || `Shop ${name} at LEVIX \u2014 premium heavyweight streetwear with free delivery across India.`, 160);
    return {
      ...base,
      title: `${name} | ${brand}`,
      description: desc,
      canonical: url,
      image: image || defaultImage,
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${name} | ${brand}`,
          url,
          description: desc,
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: products.length,
            itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${site}/products/${p.slug}`, name: p.name }))
          }
        },
        breadcrumb([
          ["Home", `${site}/`],
          [name, url]
        ])
      ],
      noscript: `<h1>${esc(name)}</h1><p>${esc(desc)}</p>${productLinks(products)}`
    };
  }
  const pol = pathname.match(/^\/policies\/([^/]+)\/?$/) || (pathname === "/pages/contact" ? [pathname, "contact"] : null);
  if (pol && POLICY_TITLES[pol[1]]) {
    const [t, d] = POLICY_TITLES[pol[1]];
    return { ...base, title: `${t} | ${brand}`, description: d, canonical: `${site}/policies/${pol[1]}`, noscript: `<h1>${esc(t)}</h1><p>${esc(d)}</p>` };
  }
  const pages = {
    "/pages/about": ["Our Story", "LEVIX is an independent Indian streetwear label built around heavyweight fabrics, oversized silhouettes and limited drops."],
    "/pages/track": ["Track Your Order", "Track your LEVIX order with your order number and email."],
    "/pages/store": ["Pan-India Delivery", "LEVIX ships streetwear across India with free delivery on every order."],
    "/search": ["Search", "Search LEVIX streetwear."]
  };
  const pg = pages[pathname.replace(/\/+$/, "")];
  if (pg) return { ...base, title: `${pg[0]} | ${brand}`, description: pg[1], noindex: pathname.startsWith("/search") };
  return { ...base, status: 404, noindex: true, title: `Page not found | ${brand}` };
}
var template = null;
function loadTemplate(file) {
  const mtime = import_fs.default.statSync(file).mtimeMs;
  if (!template || template.file !== file || template.mtime !== mtime) template = { file, mtime, html: import_fs.default.readFileSync(file, "utf8") };
  return template.html;
}
var cache2 = /* @__PURE__ */ new Map();
var TTL = 60 * 1e3;
function clearSeoCache() {
  cache2.clear();
}
async function renderPage(indexFile, pathname) {
  const html = loadTemplate(indexFile);
  let page;
  try {
    const hit = cache2.get(pathname);
    if (hit && Date.now() - hit.at < TTL) page = hit.page;
    else {
      page = await build(pathname);
      if (cache2.size > 2e3) cache2.clear();
      cache2.set(pathname, { at: Date.now(), page });
    }
  } catch (err) {
    console.error("SEO render failed:", err?.message || err);
    return { status: 200, html };
  }
  const settings = await getSettings().catch(() => null);
  const verify = String(settings?.googleSiteVerification || process.env.GOOGLE_SITE_VERIFICATION || "").trim();
  const head = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    `<link rel="canonical" href="${esc(page.canonical)}" />`,
    `<meta name="robots" content="${page.noindex ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1"}" />`,
    `<meta property="og:type" content="${page.type}" />`,
    `<meta property="og:site_name" content="LEVIX" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${esc(page.canonical)}" />`,
    `<meta property="og:image" content="${esc(page.image)}" />`,
    `<meta property="og:image:alt" content="${esc(page.title)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(page.title)}" />`,
    `<meta name="twitter:description" content="${esc(page.description)}" />`,
    `<meta name="twitter:image" content="${esc(page.image)}" />`,
    page.extraMeta || "",
    verify ? `<meta name="google-site-verification" content="${esc(verify.replace(/^.*content="([^"]+)".*$/, "$1"))}" />` : "",
    ...page.jsonLd.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>`)
  ].filter(Boolean).join("\n    ");
  let out = html.replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, `<!--seo-->
    ${head}
    <!--/seo-->`);
  if (page.noscript) out = out.replace(/<noscript>[\s\S]*?<\/noscript>/, `<noscript>${page.noscript}<p>Please enable JavaScript to shop at LEVIX.</p></noscript>`);
  return { status: page.status, html: out };
}

// src/controllers/authMailController.ts
var import_zod2 = require("zod");

// src/config/firebase-admin.ts
var import_app = require("firebase-admin/app");
var import_auth = require("firebase-admin/auth");
var import_fs2 = __toESM(require("fs"), 1);
init_env();
var firebaseApp = null;
var hasServiceAccount = false;
function getFirebaseAdmin() {
  if (firebaseApp) return firebaseApp;
  if ((0, import_app.getApps)().length > 0) {
    firebaseApp = (0, import_app.getApps)()[0];
    return firebaseApp;
  }
  if (env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    try {
      const serviceAccount = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON);
      if (serviceAccount.private_key) serviceAccount.private_key = String(serviceAccount.private_key).replace(/\\n/g, "\n");
      firebaseApp = (0, import_app.initializeApp)({ credential: (0, import_app.cert)(serviceAccount) });
      hasServiceAccount = true;
      console.log("\u2713 Firebase Admin initialised with service account (JSON variable).");
      return firebaseApp;
    } catch (err) {
      console.warn("\u26A0\uFE0F FIREBASE_SERVICE_ACCOUNT_JSON could not be read:", err?.message);
    }
  }
  if (env.FIREBASE_SERVICE_ACCOUNT_PATH && import_fs2.default.existsSync(env.FIREBASE_SERVICE_ACCOUNT_PATH)) {
    const serviceAccount = JSON.parse(import_fs2.default.readFileSync(env.FIREBASE_SERVICE_ACCOUNT_PATH, "utf8"));
    firebaseApp = (0, import_app.initializeApp)({ credential: (0, import_app.cert)(serviceAccount) });
    hasServiceAccount = true;
    console.log("\u2713 Firebase Admin initialised with service account file.");
    return firebaseApp;
  }
  const privateKey = (env.FIREBASE_PRIVATE_KEY || "").replace(/\\n/g, "\n");
  const keyLooksValid = privateKey.includes("-----BEGIN PRIVATE KEY-----") && privateKey.length > 1e3;
  if (env.FIREBASE_PRIVATE_KEY && !keyLooksValid) {
    console.warn("\u26A0\uFE0F FIREBASE_PRIVATE_KEY looks like a placeholder \u2014 ignoring it and verifying tokens with the project id only.");
  }
  if (env.FIREBASE_PROJECT_ID && env.FIREBASE_CLIENT_EMAIL && keyLooksValid) {
    firebaseApp = (0, import_app.initializeApp)({
      credential: (0, import_app.cert)({
        projectId: env.FIREBASE_PROJECT_ID,
        clientEmail: env.FIREBASE_CLIENT_EMAIL,
        privateKey
      })
    });
    hasServiceAccount = true;
    console.log("\u2713 Firebase Admin initialised with service account credentials.");
    return firebaseApp;
  }
  if (!env.FIREBASE_PROJECT_ID) {
    throw new Error("FIREBASE_PROJECT_ID is not configured \u2014 cannot verify sign-in tokens.");
  }
  firebaseApp = (0, import_app.initializeApp)({ projectId: env.FIREBASE_PROJECT_ID });
  console.log(`\u2713 Firebase Admin initialised for token verification (project: ${env.FIREBASE_PROJECT_ID}).`);
  return firebaseApp;
}
var adminAuth = () => (0, import_auth.getAuth)(getFirebaseAdmin());
function firebaseHasServiceAccount() {
  try {
    getFirebaseAdmin();
  } catch {
    return false;
  }
  return hasServiceAccount;
}

// src/controllers/authMailController.ts
init_env();
init_mailer();
var SITE2 = env.FRONTEND_URL || "https://thelevix.shop";
function onOurDomain(link) {
  try {
    const u = new URL(link);
    const site = new URL(SITE2);
    u.protocol = site.protocol;
    u.host = site.host;
    return u.toString();
  } catch {
    return link;
  }
}
function authMailReady() {
  return isMailConfigured() && firebaseHasServiceAccount();
}
function notReady(res) {
  res.status(503).json({ error: "Branded emails are not configured yet.", fallback: true });
}
async function sendVerification(req, res) {
  if (!authMailReady()) return notReady(res);
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) {
    res.status(401).json({ error: "Please sign in again." });
    return;
  }
  const decoded = await adminAuth().verifyIdToken(token);
  const user = await adminAuth().getUser(decoded.uid);
  if (!user.email) {
    res.status(400).json({ error: "Your account has no email address." });
    return;
  }
  if (user.emailVerified) {
    res.json({ success: true, alreadyVerified: true });
    return;
  }
  const link = onOurDomain(await adminAuth().generateEmailVerificationLink(user.email, { url: `${SITE2}/account` }));
  const name = (user.displayName || "").trim().split(" ")[0] || "there";
  const { html, text } = brandedEmail({
    preheader: "Confirm your email to finish setting up your LEVIX account.",
    title: "Verify your email",
    greeting: `Hi ${name},`,
    body: "Welcome to LEVIX! Tap the button below to confirm your email address and finish setting up your account.",
    button: "Verify my email",
    link,
    footnote: "If you didn't create a LEVIX account, you can safely ignore this email."
  });
  await sendMail(user.email, "Verify your email for LEVIX", html, text);
  res.json({ success: true });
}
async function sendPasswordReset(req, res) {
  if (!authMailReady()) return notReady(res);
  const { email } = import_zod2.z.object({ email: import_zod2.z.string().trim().toLowerCase().email("Enter a valid email address").max(190) }).parse(req.body);
  try {
    const link = onOurDomain(await adminAuth().generatePasswordResetLink(email, { url: `${SITE2}/login` }));
    const { html, text } = brandedEmail({
      preheader: "Reset the password for your LEVIX account.",
      title: "Reset your password",
      greeting: "Hi,",
      body: "We received a request to reset the password for your LEVIX account. Tap the button below to choose a new password. The link expires in 1 hour.",
      button: "Reset password",
      link,
      footnote: "If you didn't ask to reset your password, you can ignore this email \u2014 your password won't change."
    });
    await sendMail(email, "Reset your LEVIX password", html, text);
  } catch (err) {
    if (err?.code !== "auth/user-not-found" && err?.code !== "auth/email-not-found") throw err;
  }
  res.json({ success: true });
}

// src/app.ts
init_errorHandler();

// src/routes/authRoutes.ts
var import_express = require("express");

// src/middleware/verifyFirebaseToken.ts
var import_client4 = require("@prisma/client");
init_db();
init_env();
var USER_CACHE_TTL_MS = 5 * 60 * 1e3;
var userCache = /* @__PURE__ */ new Map();
function extractBearer(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return null;
  const token = header.slice(7).trim();
  return token || null;
}
async function syncUser(decoded) {
  const uid = decoded.uid;
  const email = (decoded.email || `${uid}@users.thelevix.shop`).trim().toLowerCase();
  const emailVerified = Boolean(decoded.email_verified);
  const role = emailVerified && isAdminEmail(email) ? import_client4.Role.ADMIN : import_client4.Role.CUSTOMER;
  const cacheKey = `${uid}:${email}:${role}`;
  const cached = userCache.get(cacheKey);
  if (cached && cached.expires > Date.now()) return cached.user;
  let user = await prisma.user.findUnique({ where: { firebaseUid: uid } });
  if (!user) {
    const byEmail = await prisma.user.findUnique({ where: { email } });
    if (byEmail) {
      user = await prisma.user.update({
        where: { id: byEmail.id },
        data: { firebaseUid: uid, role, ...decoded.name && !byEmail.name ? { name: decoded.name } : {} }
      });
    } else {
      user = await prisma.user.create({
        data: { firebaseUid: uid, email, name: decoded.name || null, role }
      });
    }
  } else if (user.email !== email || user.role !== role || !user.name && decoded.name) {
    user = await prisma.user.update({
      where: { id: user.id },
      data: { email, role, ...!user.name && decoded.name ? { name: decoded.name } : {} }
    });
  }
  const authUser = {
    id: user.id,
    firebaseUid: user.firebaseUid,
    email: user.email,
    name: user.name,
    role: user.role,
    emailVerified
  };
  userCache.set(cacheKey, { user: authUser, expires: Date.now() + USER_CACHE_TTL_MS });
  if (userCache.size > 5e3) {
    const now = Date.now();
    for (const [k, v] of userCache) if (v.expires < now) userCache.delete(k);
  }
  return authUser;
}
async function verifyFirebaseToken(req, res, next) {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ error: "Please sign in to continue." });
    return;
  }
  let decoded;
  try {
    decoded = await adminAuth().verifyIdToken(token);
  } catch (err) {
    res.status(401).json({ error: "Your session has expired. Please sign in again." });
    return;
  }
  try {
    req.user = await syncUser(decoded);
    next();
  } catch (err) {
    next(err);
  }
}
async function optionalAuth(req, _res, next) {
  const token = extractBearer(req);
  if (!token) return next();
  try {
    const decoded = await adminAuth().verifyIdToken(token);
    req.user = await syncUser(decoded);
  } catch {
  }
  next();
}
function requireAdmin(req, res, next) {
  if (!req.user) {
    res.status(401).json({ error: "Please sign in to continue." });
    return;
  }
  if (req.user.role !== import_client4.Role.ADMIN || !req.user.emailVerified || !isAdminEmail(req.user.email)) {
    res.status(403).json({ error: "Admin access is restricted to the store owner." });
    return;
  }
  next();
}

// src/routes/authRoutes.ts
init_errorHandler();

// src/controllers/authController.ts
var import_zod4 = require("zod");
init_db();
init_errorHandler();

// src/utils/instagram.ts
function normalizeInstagram(raw) {
  if (typeof raw !== "string") return null;
  let v = raw.trim();
  if (!v) return null;
  const m = v.match(/instagram\.com\/([^/?#\s]+)/i);
  if (m) v = m[1];
  v = v.replace(/^@+/, "").replace(/\/+$/, "").trim().toLowerCase();
  return v || null;
}
var INSTAGRAM_RE = /^(?!\.)(?!.*\.\.)(?!.*\.$)[a-z0-9._]{1,30}$/;

// src/controllers/authController.ts
var phoneSchema = import_zod4.z.string().trim().transform((v) => v.replace(/[\s-]/g, "")).refine((v) => /^(\+91)?[6-9]\d{9}$/.test(v), "Enter a valid 10-digit Indian mobile number");
var addressSchema = import_zod4.z.object({
  fullName: import_zod4.z.string().trim().min(2).max(100),
  line1: import_zod4.z.string().trim().min(3).max(200),
  line2: import_zod4.z.string().trim().max(200).optional().or(import_zod4.z.literal("")).transform((v) => v || void 0),
  city: import_zod4.z.string().trim().min(2).max(80),
  state: import_zod4.z.string().trim().min(2).max(80),
  postalCode: import_zod4.z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit PIN code"),
  country: import_zod4.z.string().trim().default("India"),
  phone: phoneSchema,
  isDefault: import_zod4.z.boolean().default(false)
});
async function getProfile(req, res) {
  if (!req.user) throw new AppError("Please sign in to continue.", 401);
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: {
      addresses: { orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] },
      _count: { select: { orders: true, reviews: true } }
    }
  });
  if (!user) throw new AppError("Profile not found", 404);
  res.set("Cache-Control", "no-store");
  res.json({ user: { ...user, emailVerified: req.user.emailVerified } });
}
async function updateProfile(req, res) {
  if (!req.user) throw new AppError("Please sign in to continue.", 401);
  const { name, phone, instagram: ig } = import_zod4.z.object({
    name: import_zod4.z.string().trim().min(2).max(100).optional(),
    phone: phoneSchema.optional(),
    // '' clears it; omitted leaves it unchanged
    instagram: import_zod4.z.string().max(200).optional().transform((v) => v === void 0 ? void 0 : normalizeInstagram(v)).refine((v) => v == null || INSTAGRAM_RE.test(v), "That Instagram ID doesn't look right. Use letters, numbers, dots or underscores.")
  }).parse(req.body);
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { ...name ? { name } : {}, ...phone ? { phone } : {}, ...ig !== void 0 ? { instagram: ig } : {} }
  });
  res.json({ user });
}
async function addAddress(req, res) {
  if (!req.user) throw new AppError("Please sign in to continue.", 401);
  const data2 = addressSchema.parse(req.body);
  const count = await prisma.address.count({ where: { userId: req.user.id } });
  if (count >= 10) throw new AppError("You can save up to 10 addresses", 400);
  const makeDefault = data2.isDefault || count === 0;
  const address = await prisma.$transaction(async (tx) => {
    if (makeDefault) {
      await tx.address.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } });
    }
    return tx.address.create({ data: { ...data2, isDefault: makeDefault, userId: req.user.id } });
  });
  res.status(201).json({ address });
}
async function setDefaultAddress(req, res) {
  if (!req.user) throw new AppError("Please sign in to continue.", 401);
  const address = await prisma.address.findFirst({ where: { id: req.params.id, userId: req.user.id } });
  if (!address) throw new AppError("Address not found", 404);
  await prisma.$transaction([
    prisma.address.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } }),
    prisma.address.update({ where: { id: address.id }, data: { isDefault: true } })
  ]);
  res.json({ success: true });
}
async function updateAddress(req, res) {
  if (!req.user) throw new AppError("Please sign in to continue.", 401);
  const existing = await prisma.address.findFirst({ where: { id: req.params.id, userId: req.user.id } });
  if (!existing) throw new AppError("Address not found", 404);
  const data2 = addressSchema.parse(req.body);
  const address = await prisma.$transaction(async (tx) => {
    if (data2.isDefault) await tx.address.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } });
    return tx.address.update({
      where: { id: existing.id },
      data: { ...data2, line2: data2.line2 ?? null, isDefault: data2.isDefault || existing.isDefault }
    });
  });
  res.json({ address });
}
async function deleteAddress(req, res) {
  if (!req.user) throw new AppError("Please sign in to continue.", 401);
  const existing = await prisma.address.findFirst({ where: { id: req.params.id, userId: req.user.id } });
  if (!existing) {
    res.json({ success: true });
    return;
  }
  await prisma.address.delete({ where: { id: existing.id } });
  if (existing.isDefault) {
    const next = await prisma.address.findFirst({ where: { userId: req.user.id }, orderBy: { createdAt: "desc" } });
    if (next) await prisma.address.update({ where: { id: next.id }, data: { isDefault: true } });
  }
  res.json({ success: true });
}

// src/routes/authRoutes.ts
var router = (0, import_express.Router)();
router.use(authRateLimiter);
router.use(verifyFirebaseToken);
router.get("/profile", asyncHandler(getProfile));
router.put("/profile", asyncHandler(updateProfile));
router.post("/addresses", asyncHandler(addAddress));
router.put("/addresses/:id", asyncHandler(updateAddress));
router.patch("/addresses/:id/default", asyncHandler(setDefaultAddress));
router.delete("/addresses/:id", asyncHandler(deleteAddress));
var authRoutes_default = router;

// src/routes/productRoutes.ts
var import_express2 = require("express");
init_errorHandler();

// src/controllers/productController.ts
init_db();
init_errorHandler();
init_bestsellers();
function buildOrderBy(sort) {
  switch (sort) {
    case "price-asc":
      return { basePrice: "asc" };
    case "price-desc":
      return { basePrice: "desc" };
    case "name-asc":
      return { name: "asc" };
    case "newest":
      return { createdAt: "desc" };
    case "featured":
    default:
      return [{ position: "asc" }, { isFeatured: "desc" }, { createdAt: "desc" }];
  }
}
async function getProducts(req, res) {
  const { category, collection, search, sort, featured, gender } = req.query;
  const page = Math.max(1, parseInt(String(req.query.page || "1"), 10) || 1);
  const take = Math.min(100, Math.max(1, parseInt(String(req.query.limit || "24"), 10) || 24));
  const skip = (page - 1) * take;
  const where = { isActive: true };
  const catSlug = category || collection;
  const g = genderFilter(gender || (catSlug === "men" || catSlug === "women" ? catSlug : ""));
  if (g) Object.assign(where, g);
  if (catSlug && !["all", "all-products", "new-in", "men", "women"].includes(catSlug)) {
    where.OR = [
      { category: { slug: catSlug } },
      { collections: { some: { collection: { slug: catSlug, isActive: true } } } }
    ];
  }
  if (featured === "true") where.isFeatured = true;
  const and = [];
  const sizes = String(req.query.sizes || "").split(",").map((v) => v.trim().toUpperCase()).filter(Boolean).slice(0, 20);
  const inStock = req.query.inStock === "true";
  if (sizes.length || inStock) {
    and.push({
      variants: {
        some: {
          ...sizes.length ? { size: { in: sizes } } : {},
          ...inStock ? { stockQuantity: { gt: 0 } } : {}
        }
      }
    });
  }
  const colors = String(req.query.colors || "").split(",").map((v) => v.trim().toUpperCase()).filter(Boolean).slice(0, 20);
  if (colors.length) and.push({ colorGroup: { in: colors } });
  const minPrice = parseInt(String(req.query.minPrice || ""), 10);
  const maxPrice = parseInt(String(req.query.maxPrice || ""), 10);
  if (Number.isFinite(minPrice) && minPrice > 0) and.push({ basePrice: { gte: minPrice } });
  if (Number.isFinite(maxPrice) && maxPrice > 0) and.push({ basePrice: { lte: maxPrice } });
  if (and.length) where.AND = [...Array.isArray(where.AND) ? where.AND : where.AND ? [where.AND] : [], ...and];
  if (search && search.trim()) {
    const q = search.trim().slice(0, 100);
    const searchOr = [
      { name: { contains: q } },
      { description: { contains: q } },
      { slug: { contains: q } },
      { category: { name: { contains: q } } }
    ];
    where.AND = [...Array.isArray(where.AND) ? where.AND : where.AND ? [where.AND] : [], { OR: searchOr }];
  }
  const autoCat = catSlug && (!sort || sort === "featured") && !["all", "all-products", "new-in", "men", "women"].includes(catSlug) ? await prisma.category.findUnique({ where: { slug: catSlug }, select: { autoSort: true } }) : null;
  if (autoCat?.autoSort) {
    const all = await prisma.product.findMany({
      where,
      select: { id: true, pinned: true, salesScore: true, position: true, createdAt: true },
      take: 2e3
    });
    const ids = sortBestSellers(all).slice(skip, skip + take).map((p) => p.id);
    const rows = await prisma.product.findMany({ where: { id: { in: ids } }, include: productListInclude });
    const byId = new Map(rows.map((r) => [r.id, r]));
    res.set("Cache-Control", "no-cache");
    res.json({
      products: ids.map((id) => byId.get(id)).filter(Boolean).map(serializeProduct),
      pagination: { page, limit: take, total: all.length, totalPages: Math.ceil(all.length / take) }
    });
    return;
  }
  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({ where, orderBy: buildOrderBy(sort), skip, take, include: productListInclude })
  ]);
  res.set("Cache-Control", "no-cache");
  res.json({
    products: products.map(serializeProduct),
    pagination: { page, limit: take, total, totalPages: Math.ceil(total / take) }
  });
}
async function getProductBySlug(req, res) {
  const { slug } = req.params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      ...productFullInclude,
      reviews: { where: { isApproved: true }, orderBy: { createdAt: "desc" }, take: 10 }
    }
  });
  if (!product || !product.isActive) {
    throw new AppError("This product is no longer available", 404);
  }
  const relatedProducts = await prisma.product.findMany({
    where: {
      id: { not: product.id },
      isActive: true,
      ...product.categoryId ? { categoryId: product.categoryId } : {},
      ...product.gender === "MEN" ? genderFilter("men") : product.gender === "WOMEN" ? genderFilter("women") : {}
    },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    take: 4,
    include: productListInclude
  });
  res.set("Cache-Control", "no-cache");
  res.json({ product: serializeProduct(product), relatedProducts: relatedProducts.map(serializeProduct) });
}
async function getCategories(_req, res) {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: { where: { isActive: true } } } } }
  });
  res.set("Cache-Control", "no-cache");
  res.json({ categories });
}
async function getFilterOptions(_req, res) {
  const [variants, colors, agg] = await Promise.all([
    prisma.productVariant.findMany({ where: { product: { isActive: true } }, distinct: ["size"], select: { size: true } }),
    prisma.product.findMany({ where: { isActive: true, colorGroup: { not: null } }, distinct: ["colorGroup"], select: { colorGroup: true } }),
    prisma.product.aggregate({ where: { isActive: true }, _min: { basePrice: true }, _max: { basePrice: true } })
  ]);
  const order = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"];
  res.set("Cache-Control", "no-cache");
  res.json({
    sizes: variants.map((v) => v.size).sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99)),
    colors: colors.map((c) => c.colorGroup).filter(Boolean),
    minPrice: agg._min.basePrice || 0,
    maxPrice: agg._max.basePrice || 0
  });
}

// src/routes/productRoutes.ts
var router2 = (0, import_express2.Router)();
router2.get("/", asyncHandler(getProducts));
router2.get("/filters/options", asyncHandler(getFilterOptions));
router2.get("/:slug", asyncHandler(getProductBySlug));
var productRoutes_default = router2;

// src/routes/collectionRoutes.ts
var import_express3 = require("express");
init_errorHandler();

// src/controllers/collectionController.ts
init_db();
init_errorHandler();
init_bestsellers();
function orderByFor(sort) {
  switch (sort) {
    case "price-asc":
      return { basePrice: "asc" };
    case "price-desc":
      return { basePrice: "desc" };
    case "newest":
      return { createdAt: "desc" };
    default:
      return [{ position: "asc" }, { isFeatured: "desc" }, { createdAt: "desc" }];
  }
}
async function getCollections(_req, res) {
  const [collections, categories] = await Promise.all([
    prisma.collection.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: { _count: { select: { products: true } } }
    }),
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { products: { where: { isActive: true } } } } }
    })
  ]);
  const curated = collections.map((c) => ({
    id: c.id,
    type: "collection",
    name: c.name,
    slug: c.slug,
    description: c.description,
    bannerImageUrl: c.bannerImageUrl,
    mobileBannerUrl: c.mobileBannerUrl,
    _count: { products: c._count.products }
  }));
  const seen = new Set(curated.map((c) => c.slug));
  const cats = categories.filter((c) => !seen.has(c.slug)).map((c) => ({
    id: c.id,
    type: "category",
    name: c.name,
    slug: c.slug,
    description: c.description,
    bannerImageUrl: c.imageUrl,
    group: c.group,
    _count: { products: c._count.products }
  }));
  res.set("Cache-Control", "no-cache");
  res.json({ collections: [...curated, ...cats] });
}
async function getCollectionBySlug(req, res) {
  const { slug } = req.params;
  const sort = String(req.query.sort || "featured");
  const g = genderFilter(req.query.gender);
  const matchesGender = (p) => !g || g.gender.in.includes(p.gender || "UNISEX");
  const collection = await prisma.collection.findUnique({
    where: { slug },
    include: {
      products: {
        orderBy: { sortOrder: "asc" },
        include: { product: { include: productListInclude } }
      }
    }
  });
  if (collection && collection.isActive) {
    let products2 = collection.products.map((cp) => cp.product).filter((p) => p.isActive && matchesGender(p));
    if (sort === "price-asc") products2 = products2.sort((a, b) => a.basePrice - b.basePrice);
    else if (sort === "price-desc") products2 = products2.sort((a, b) => b.basePrice - a.basePrice);
    else if (sort === "newest") products2 = products2.sort((a, b) => +b.createdAt - +a.createdAt);
    else products2 = products2.sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
    res.json({
      collection: {
        id: collection.id,
        type: "collection",
        name: collection.name,
        slug: collection.slug,
        description: collection.description,
        bannerImageUrl: collection.bannerImageUrl,
        mobileBannerUrl: collection.mobileBannerUrl
      },
      products: products2.map(serializeProduct)
    });
    return;
  }
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category && (slug === "men" || slug === "women")) {
    const dept = genderFilter(slug);
    const products2 = await prisma.product.findMany({
      where: { isActive: true, ...dept },
      orderBy: orderByFor(sort),
      take: 300,
      include: productListInclude
    });
    res.json({
      collection: { id: slug, type: "department", name: slug === "men" ? "Men" : "Women", slug, description: null, bannerImageUrl: null },
      products: products2.map(serializeProduct)
    });
    return;
  }
  if (!category) throw new AppError("Collection not found", 404);
  let products = await prisma.product.findMany({
    where: { isActive: true, categoryId: category.id, ...g || {} },
    orderBy: orderByFor(sort),
    take: 200,
    include: productListInclude
  });
  if (category.autoSort && !["price-asc", "price-desc", "newest"].includes(sort)) products = sortBestSellers(products);
  res.json({
    collection: {
      id: category.id,
      type: "category",
      name: category.name,
      slug: category.slug,
      description: category.description,
      bannerImageUrl: category.imageUrl,
      group: category.group
    },
    products: products.map(serializeProduct)
  });
}

// src/routes/collectionRoutes.ts
var router3 = (0, import_express3.Router)();
router3.get("/", asyncHandler(getCollections));
router3.get("/:slug", asyncHandler(getCollectionBySlug));
var collectionRoutes_default = router3;

// src/routes/cartRoutes.ts
var import_express4 = require("express");
init_errorHandler();

// src/controllers/cartController.ts
var import_zod5 = require("zod");
init_db();
init_errorHandler();
init_store();
var cartInclude = {
  items: {
    orderBy: { createdAt: "asc" },
    include: {
      variant: {
        include: {
          product: { include: { images: { orderBy: { sortOrder: "asc" }, take: 30 } } }
        }
      }
    }
  }
};
function imageForColor(images, color) {
  if (color) {
    const match = images.find((i) => i.color && i.color.toLowerCase() === color.toLowerCase());
    if (match) return match.url;
  }
  return images.find((i) => !i.color)?.url || images[0]?.url || null;
}
var ANON_TOKEN_RE = /^[A-Za-z0-9_-]{16,80}$/;
function getAnonymousToken(req) {
  const raw = req.headers["x-anonymous-token"] || (req.body && typeof req.body.anonymousToken === "string" ? req.body.anonymousToken : void 0) || (typeof req.query.anonymousToken === "string" ? req.query.anonymousToken : void 0);
  if (!raw) return void 0;
  const token = String(raw).trim();
  return ANON_TOKEN_RE.test(token) ? token : void 0;
}
async function resolveCart(userId, anonymousToken) {
  if (userId) {
    let cart = await prisma.cart.findUnique({ where: { userId }, include: cartInclude });
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId }, include: cartInclude });
    }
    if (anonymousToken) {
      const guestCart = await prisma.cart.findUnique({ where: { anonymousToken }, include: { items: true } });
      if (guestCart && guestCart.id !== cart.id) {
        if (guestCart.items.length > 0) {
          for (const item of guestCart.items) {
            const existing = cart.items.find((i) => i.variantId === item.variantId);
            if (existing) {
              await prisma.cartItem.update({
                where: { id: existing.id },
                data: { quantity: Math.max(existing.quantity, item.quantity) }
              });
            } else {
              await prisma.cartItem.create({ data: { cartId: cart.id, variantId: item.variantId, quantity: item.quantity } });
            }
          }
        }
        await prisma.cart.delete({ where: { id: guestCart.id } }).catch(() => void 0);
        cart = await prisma.cart.findUniqueOrThrow({ where: { id: cart.id }, include: cartInclude });
      }
    }
    return cart;
  }
  if (anonymousToken) {
    let cart = await prisma.cart.findUnique({ where: { anonymousToken }, include: cartInclude });
    if (!cart) {
      cart = await prisma.cart.create({ data: { anonymousToken }, include: cartInclude });
    }
    return cart;
  }
  throw new AppError("Cart session missing. Please refresh the page.", 400);
}
async function formatCart(cart) {
  const settings = await getSettings();
  let subtotalPaise = 0;
  const items = cart.items.filter((item) => item.variant && item.variant.product && item.variant.product.isActive).map((item) => {
    const unitPrice = item.variant.product.basePrice + item.variant.priceDelta;
    const total = unitPrice * item.quantity;
    subtotalPaise += total;
    return {
      id: item.id,
      variantId: item.variantId,
      quantity: item.quantity,
      size: item.variant.size,
      color: item.variant.color,
      colorHex: item.variant.colorHex,
      stockQuantity: item.variant.stockQuantity,
      productId: item.variant.product.id,
      productName: item.variant.product.name,
      productSlug: item.variant.product.slug,
      unitPricePaise: unitPrice,
      totalPaise: total,
      imageUrl: imageForColor(item.variant.product.images, item.variant.color)
    };
  });
  const shippingPaise = calculateShippingPaise(subtotalPaise, settings);
  const threshold = settings.shippingFee > 0 ? Math.max(0, settings.freeShippingThreshold) * 100 : 0;
  return {
    cartId: cart.id,
    items,
    itemCount: items.reduce((acc, it) => acc + it.quantity, 0),
    subtotalPaise,
    shippingPaise,
    totalPaise: subtotalPaise + shippingPaise,
    freeShippingThresholdPaise: threshold,
    remainingForFreeShippingPaise: Math.max(0, threshold - subtotalPaise)
  };
}
async function sendCart(req, res) {
  const cart = await resolveCart(req.user?.id, getAnonymousToken(req));
  res.set("Cache-Control", "no-store");
  res.json(await formatCart(cart));
}
async function getCart(req, res) {
  await sendCart(req, res);
}
var addToCartSchema = import_zod5.z.object({
  variantId: import_zod5.z.string().min(1).max(64),
  quantity: import_zod5.z.number().int().min(1).max(20).default(1)
});
async function addToCart(req, res) {
  const { variantId, quantity } = addToCartSchema.parse(req.body);
  const variant = await prisma.productVariant.findUnique({ where: { id: variantId }, include: { product: true } });
  if (!variant || !variant.product.isActive) {
    throw new AppError("This size is no longer available", 404);
  }
  const cart = await resolveCart(req.user?.id, getAnonymousToken(req));
  const existing = cart.items.find((i) => i.variantId === variantId);
  const newQuantity = (existing?.quantity || 0) + quantity;
  if (variant.stockQuantity <= 0) {
    throw new AppError(`${variant.color ? variant.color + " / " : ""}Size ${variant.size} is sold out`, 400);
  }
  if (newQuantity > variant.stockQuantity) {
    throw new AppError(`Only ${variant.stockQuantity} left in size ${variant.size}`, 400);
  }
  if (existing) {
    await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: newQuantity } });
  } else {
    await prisma.cartItem.create({ data: { cartId: cart.id, variantId, quantity } });
  }
  await sendCart(req, res);
}
async function findOwnedItem(req, itemId) {
  const cart = await resolveCart(req.user?.id, getAnonymousToken(req));
  const item = await prisma.cartItem.findFirst({ where: { id: itemId, cartId: cart.id }, include: { variant: true } });
  if (!item) throw new AppError("Item not found in your bag", 404);
  return item;
}
async function updateCartItem(req, res) {
  const { quantity } = import_zod5.z.object({ quantity: import_zod5.z.number().int().min(0).max(20) }).parse(req.body);
  const item = await findOwnedItem(req, req.params.id);
  if (quantity === 0) {
    await prisma.cartItem.delete({ where: { id: item.id } });
  } else {
    if (quantity > item.variant.stockQuantity) {
      throw new AppError(`Only ${item.variant.stockQuantity} left in size ${item.variant.size}`, 400);
    }
    await prisma.cartItem.update({ where: { id: item.id }, data: { quantity } });
  }
  await sendCart(req, res);
}
async function removeCartItem(req, res) {
  const item = await findOwnedItem(req, req.params.id);
  await prisma.cartItem.delete({ where: { id: item.id } });
  await sendCart(req, res);
}

// src/routes/cartRoutes.ts
var router4 = (0, import_express4.Router)();
router4.use(optionalAuth);
router4.get("/", asyncHandler(getCart));
router4.post("/items", asyncHandler(addToCart));
router4.put("/items/:id", asyncHandler(updateCartItem));
router4.delete("/items/:id", asyncHandler(removeCartItem));
var cartRoutes_default = router4;

// src/routes/orderRoutes.ts
var import_express5 = require("express");
init_errorHandler();

// src/controllers/orderController.ts
var import_zod7 = require("zod");
var import_client7 = require("@prisma/client");
init_db();
init_env();
init_errorHandler();
init_store();

// src/controllers/returnsController.ts
var import_client6 = require("@prisma/client");
var import_zod6 = require("zod");
init_db();
init_env();
init_errorHandler();
init_orders();
init_mailer();
init_store();
init_push();

// src/controllers/mediaController.ts
var import_fs3 = __toESM(require("fs"), 1);
var import_os = __toESM(require("os"), 1);
var import_path = __toESM(require("path"), 1);
init_db();
init_errorHandler();
var MAX_BYTES = 64 * 1024 * 1024;
function sniff(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 255 && buf[1] === 216 && buf[2] === 255) return { mime: "image/jpeg", ext: "jpg" };
  if (buf.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return { mime: "image/png", ext: "png" };
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return { mime: "image/webp", ext: "webp" };
  if (buf.subarray(0, 6).toString("ascii") === "GIF87a" || buf.subarray(0, 6).toString("ascii") === "GIF89a") return { mime: "image/gif", ext: "gif" };
  if (buf.subarray(4, 12).toString("ascii").startsWith("ftypavif")) return { mime: "image/avif", ext: "avif" };
  return null;
}
async function uploadMedia(req, res) {
  const body = req.body;
  if (!Buffer.isBuffer(body) || body.length === 0) throw new AppError("No image received", 400);
  if (body.length > MAX_BYTES) throw new AppError("Image is too large (max 64 MB)", 413);
  const kind = sniff(body);
  if (!kind) throw new AppError("Only JPG, PNG, WEBP, GIF or AVIF images can be uploaded", 415);
  const width = Number(req.headers["x-image-width"]) || null;
  const height = Number(req.headers["x-image-height"]) || null;
  const fileName = String(req.headers["x-file-name"] || "").slice(0, 180) || null;
  const file = await prisma.mediaFile.create({
    data: { mime: kind.mime, size: body.length, width, height, fileName: fileName ? decodeURIComponent(fileName) : null, data: body },
    select: { id: true }
  });
  res.status(201).json({ id: file.id, url: `/media/${file.id}.${kind.ext}`, size: body.length, width, height });
}
var VIDEO_CHUNK = 4 * 1024 * 1024;
var MAX_VIDEO_BYTES = 60 * 1024 * 1024;
function sniffVideo(buf) {
  if (buf.length < 12) return null;
  if (buf.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buf.subarray(8, 12).toString("ascii");
    return brand.startsWith("qt") ? { mime: "video/quicktime", ext: "mov" } : { mime: "video/mp4", ext: "mp4" };
  }
  if (buf[0] === 26 && buf[1] === 69 && buf[2] === 223 && buf[3] === 163) return { mime: "video/webm", ext: "webm" };
  return null;
}
var extFor = (mime) => mime === "video/webm" ? "webm" : mime === "video/quicktime" ? "mov" : "mp4";
async function uploadVideoChunk(req, res) {
  const body = req.body;
  const id = String(req.headers["x-upload-id"] || "");
  const idx = Number(req.headers["x-chunk-index"]);
  const total = Number(req.headers["x-chunk-total"]);
  const totalSize = Number(req.headers["x-total-size"]);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw new AppError("Invalid upload id", 400);
  if (!Buffer.isBuffer(body) || body.length === 0) throw new AppError("No video data received", 400);
  if (!Number.isInteger(idx) || !Number.isInteger(total) || total < 1 || idx < 0 || idx >= total) throw new AppError("Invalid video piece", 400);
  if (!Number.isFinite(totalSize) || totalSize <= 0 || totalSize > MAX_VIDEO_BYTES) throw new AppError("Video is too large (max 60 MB)", 413);
  if (total !== Math.ceil(totalSize / VIDEO_CHUNK)) throw new AppError("Video piece count does not match its size", 400);
  const expected = idx < total - 1 ? VIDEO_CHUNK : totalSize - VIDEO_CHUNK * (total - 1);
  if (body.length !== expected) throw new AppError("Video piece has the wrong size \u2014 please try the upload again", 400);
  if (idx === 0) {
    const kind = sniffVideo(body);
    if (!kind) throw new AppError("Only MP4, MOV or WEBM videos can be uploaded", 415);
    const existing = await prisma.mediaFile.findUnique({ where: { id }, select: { complete: true } });
    if (existing?.complete) throw new AppError("This upload is already finished", 409);
    const fileName = String(req.headers["x-file-name"] || "").slice(0, 180);
    await prisma.mediaFile.upsert({
      where: { id },
      update: { mime: kind.mime, size: totalSize, chunkCount: total, complete: false },
      create: {
        id,
        mime: kind.mime,
        size: totalSize,
        fileName: fileName ? decodeURIComponent(fileName) : null,
        data: Buffer.alloc(0),
        chunkCount: total,
        complete: false
      }
    });
  } else {
    const file2 = await prisma.mediaFile.findUnique({ where: { id }, select: { complete: true, chunkCount: true, size: true } });
    if (!file2 || file2.complete || file2.chunkCount !== total || file2.size !== totalSize) throw new AppError("Upload not found \u2014 please start again", 404);
  }
  await prisma.mediaChunk.upsert({
    where: { mediaId_idx: { mediaId: id, idx } },
    update: { data: body },
    create: { mediaId: id, idx, data: body }
  });
  if (idx < total - 1) {
    res.json({ ok: true, received: idx + 1, total });
    return;
  }
  const count = await prisma.mediaChunk.count({ where: { mediaId: id } });
  if (count !== total) throw new AppError("Some video pieces are missing \u2014 please upload again", 400);
  const file = await prisma.mediaFile.update({ where: { id }, data: { complete: true }, select: { mime: true } });
  res.status(201).json({ id, url: `/media/${id}.${extFor(file.mime)}`, size: totalSize });
}
async function serveMedia(req, res) {
  const id = String(req.params.file || "").split(".")[0];
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    res.status(404).end();
    return;
  }
  if (req.headers["if-none-match"] === `"${id}"` && !req.headers.range) {
    res.status(304).end();
    return;
  }
  const meta = await prisma.mediaFile.findUnique({ where: { id }, select: { mime: true, size: true, chunkCount: true, complete: true } });
  if (!meta || !meta.complete) {
    res.status(404).end();
    return;
  }
  res.setHeader("Content-Type", meta.mime);
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  res.setHeader("ETag", `"${id}"`);
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (meta.chunkCount > 0) {
    await streamVideo(req, res, id, meta.size, meta.chunkCount);
    return;
  }
  const file = await prisma.mediaFile.findUnique({ where: { id }, select: { data: true } });
  res.end(Buffer.from(file.data));
}
var CACHE_DIR = import_path.default.join(import_os.default.tmpdir(), "levix-media-cache");
var building = /* @__PURE__ */ new Map();
async function cachedVideoFile(id, size, chunkCount) {
  const file = import_path.default.join(CACHE_DIR, id);
  try {
    const st = await import_fs3.default.promises.stat(file);
    if (st.size === size) return file;
  } catch {
  }
  if (!building.has(id)) {
    const job = (async () => {
      await import_fs3.default.promises.mkdir(CACHE_DIR, { recursive: true });
      const tmp = `${file}.${process.pid}.part`;
      const fh = await import_fs3.default.promises.open(tmp, "w");
      try {
        for (let i = 0; i < chunkCount; i++) {
          const chunk = await prisma.mediaChunk.findUnique({ where: { mediaId_idx: { mediaId: id, idx: i } }, select: { data: true } });
          if (!chunk) throw new Error(`missing chunk ${i}`);
          await fh.write(Buffer.from(chunk.data));
        }
      } finally {
        await fh.close();
      }
      const st = await import_fs3.default.promises.stat(tmp);
      if (st.size === size) await import_fs3.default.promises.rename(tmp, file);
      else await import_fs3.default.promises.unlink(tmp).catch(() => void 0);
    })().catch((err) => console.error("Video cache build failed:", err?.message || err)).finally(() => building.delete(id));
    building.set(id, job);
  }
  return null;
}
async function streamVideo(req, res, id, size, chunkCount) {
  res.setHeader("Accept-Ranges", "bytes");
  let start = 0;
  let end = size - 1;
  const range = req.headers.range;
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (!m || m[1] === "" && m[2] === "") {
      res.status(416).setHeader("Content-Range", `bytes */${size}`).end();
      return;
    }
    if (m[1] === "") {
      start = Math.max(0, size - Number(m[2]));
    } else {
      start = Number(m[1]);
      if (m[2] !== "") end = Math.min(size - 1, Number(m[2]));
    }
    if (start > end || start >= size) {
      res.status(416).setHeader("Content-Range", `bytes */${size}`).end();
      return;
    }
    if (m[2] === "") end = Math.min(end, start + 2 * VIDEO_CHUNK - 1);
    res.status(206).setHeader("Content-Range", `bytes ${start}-${end}/${size}`);
  }
  res.setHeader("Content-Length", String(end - start + 1));
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  const cached = await cachedVideoFile(id, size, chunkCount);
  if (cached) {
    const stream = import_fs3.default.createReadStream(cached, { start, end });
    stream.on("error", () => res.destroy());
    req.on("close", () => stream.destroy());
    stream.pipe(res);
    return;
  }
  let closed = false;
  req.on("close", () => closed = true);
  const first = Math.floor(start / VIDEO_CHUNK);
  const last = Math.min(chunkCount - 1, Math.floor(end / VIDEO_CHUNK));
  for (let i = first; i <= last && !closed; i++) {
    const chunk = await prisma.mediaChunk.findUnique({ where: { mediaId_idx: { mediaId: id, idx: i } }, select: { data: true } });
    if (!chunk) break;
    const buf = Buffer.from(chunk.data);
    const base = i * VIDEO_CHUNK;
    const from = Math.max(0, start - base);
    const to = Math.min(buf.length, end - base + 1);
    if (!res.write(buf.subarray(from, to))) await new Promise((r) => res.once("drain", r));
  }
  res.end();
}

// src/controllers/returnsController.ts
var RETURN_WINDOW_HOURS = 48;
var OPEN = ["REQUESTED", "APPROVED", "PICKED_UP"];
var MAX_PHOTO_BYTES = 12 * 1024 * 1024;
var REASONS = {
  DAMAGED: "Arrived damaged (torn, hole, stain, damaged print)",
  DEFECTIVE: "Manufacturing defect (stitching, peeling print, seam)",
  WRONG_ITEM: "Wrong product, colour or size received",
  MISSING: "Item missing from the parcel"
};
var STATUS_TEXT = {
  REQUESTED: "Request received",
  APPROVED: "Approved",
  REJECTED: "Not approved",
  PICKED_UP: "Item picked up",
  COMPLETED: "Completed"
};
function deliveredTime(o) {
  return o.deliveredAt || o.updatedAt;
}
function returnDeadline(o) {
  return new Date(deliveredTime(o).getTime() + RETURN_WINDOW_HOURS * 3600 * 1e3);
}
async function orderForCustomer(req) {
  const orderNumber = String(req.params.orderNumber || "");
  const key = typeof req.query.key === "string" ? req.query.key : void 0;
  const order = await prisma.order.findUnique({ where: { orderNumber }, include: { items: true, returns: { orderBy: { createdAt: "desc" } } } });
  if (!order) throw new AppError("Order not found", 404);
  const isOwner = req.user && (order.userId === req.user.id || order.customerEmail === req.user.email || req.user.role === import_client6.Role.ADMIN);
  if (!isOwner && !safeEqual(key, order.accessKey)) throw new AppError("Order not found", 404);
  return order;
}
function assertCanReturn(order) {
  if (order.status !== import_client6.OrderStatus.DELIVERED) throw new AppError("You can report a problem once your order has been delivered.", 400);
  if (Date.now() > returnDeadline(order).getTime()) {
    throw new AppError(`The ${RETURN_WINDOW_HOURS}-hour window to report a problem with this order has closed. Please contact us if you need help.`, 400);
  }
  if (order.returns.some((r) => OPEN.includes(r.status))) throw new AppError("You already have an open request for this order \u2014 we will update you soon.", 409);
}
function sniffImage(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 255 && buf[1] === 216 && buf[2] === 255) return "jpg";
  if (buf.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "png";
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "webp";
  return null;
}
async function uploadReturnPhoto(req, res) {
  const order = await orderForCustomer(req);
  assertCanReturn(order);
  const body = req.body;
  if (!Buffer.isBuffer(body) || body.length === 0) throw new AppError("No photo received", 400);
  if (body.length > MAX_PHOTO_BYTES) throw new AppError("Photo is too large (max 12 MB)", 413);
  const ext = sniffImage(body);
  if (!ext) throw new AppError("Please upload a JPG, PNG or WEBP photo", 415);
  const mime = ext === "jpg" ? "image/jpeg" : `image/${ext}`;
  const file = await prisma.mediaFile.create({
    data: { mime, size: body.length, fileName: `return-${order.orderNumber}`, data: body },
    select: { id: true }
  });
  res.status(201).json({ url: `/media/${file.id}.${ext}` });
}
async function uploadReturnVideo(req, res) {
  const order = await orderForCustomer(req);
  assertCanReturn(order);
  await uploadVideoChunk(req, res);
}
var mediaUrl = import_zod6.z.string().regex(/^\/media\/[0-9a-f-]{36}\.(jpg|png|webp|mp4|mov|webm)$/i, "Invalid file");
var createSchema = import_zod6.z.object({
  reason: import_zod6.z.enum(["DAMAGED", "DEFECTIVE", "WRONG_ITEM", "MISSING"]),
  resolution: import_zod6.z.enum(["REPLACEMENT", "REFUND"]),
  details: import_zod6.z.string().trim().min(10, "Please describe the problem in a few words (at least 10 characters)").max(2e3),
  items: import_zod6.z.array(import_zod6.z.object({ orderItemId: import_zod6.z.string().min(1), quantity: import_zod6.z.number().int().min(1).max(50) })).min(1, "Choose the item(s) with the problem").max(50),
  photos: import_zod6.z.array(mediaUrl).max(6).default([]),
  videoUrl: mediaUrl.optional().nullable(),
  refundUpi: import_zod6.z.string().trim().max(80).optional().nullable()
});
async function createReturn(req, res) {
  const order = await orderForCustomer(req);
  assertCanReturn(order);
  const data2 = createSchema.parse(req.body);
  if (data2.reason !== "MISSING" && data2.photos.length === 0) throw new AppError("Please add at least one clear photo of the problem.", 400);
  const items = data2.items.map((it) => {
    const oi = order.items.find((x) => x.id === it.orderItemId);
    if (!oi) throw new AppError("One of the chosen items is not part of this order", 400);
    if (it.quantity > oi.quantity) throw new AppError(`You ordered only ${oi.quantity} of ${oi.productName}`, 400);
    return { orderItemId: oi.id, productName: oi.productName, size: oi.size, color: oi.color, quantity: it.quantity, imageUrl: oi.imageUrl };
  });
  const cod = order.paymentMethod === "COD";
  if (data2.resolution === "REFUND" && cod && !data2.refundUpi) throw new AppError("Please share a UPI ID for the refund (Cash on Delivery orders are refunded by UPI).", 400);
  const created = await prisma.returnRequest.create({
    data: {
      orderId: order.id,
      reason: data2.reason,
      resolution: data2.resolution,
      details: data2.details,
      items,
      photos: data2.photos,
      videoUrl: data2.videoUrl || null,
      refundUpi: data2.resolution === "REFUND" && cod ? data2.refundUpi || null : null
    }
  });
  notifyNewReturn(order.id, created.id).catch((e) => console.error("Return email failed:", e?.message || e));
  res.status(201).json({ request: publicReturn(created) });
}
function publicReturn(r) {
  return {
    id: r.id,
    reason: r.reason,
    resolution: r.resolution,
    details: r.details,
    items: r.items,
    photos: r.photos,
    videoUrl: r.videoUrl,
    status: r.status,
    adminNote: r.adminNote,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt
  };
}
function returnInfo(order) {
  const delivered = order.status === import_client6.OrderStatus.DELIVERED;
  const deadline = delivered ? returnDeadline(order) : null;
  const returns = (order.returns || []).map(publicReturn);
  const open = returns.some((r) => OPEN.includes(r.status));
  return {
    returns,
    returnWindowHours: RETURN_WINDOW_HOURS,
    returnDeadline: deadline,
    canReturn: Boolean(delivered && deadline && Date.now() <= deadline.getTime() && !open)
  };
}
var esc4 = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
async function notifyNewReturn(orderId, returnId) {
  if (!isMailConfigured()) return;
  const [order, r, settings] = await Promise.all([
    prisma.order.findUnique({ where: { id: orderId } }),
    prisma.returnRequest.findUnique({ where: { id: returnId } }),
    getSettings()
  ]);
  if (!order || !r) return;
  const SITE3 = env.FRONTEND_URL || "https://thelevix.shop";
  const items = r.items.map((i) => `${i.productName} (${[i.color, i.size].filter(Boolean).join(" / ")}) \xD7 ${i.quantity}`).join(", ");
  const reason = REASONS[r.reason] || r.reason;
  const name = (order.customerName || "").trim().split(" ")[0] || "there";
  const jobs = [];
  const cust = brandedEmail({
    preheader: `We received your request for order ${order.orderNumber}.`,
    title: "Request received",
    greeting: `Hi ${name},`,
    body: `We have received your ${r.resolution === "REFUND" ? "refund" : "replacement"} request for order ${order.orderNumber} (${reason}). Our team will review it within 2 business days and update you by email. Please keep the product unused with its tags and packaging until then.`,
    button: "View request",
    link: `${SITE3}/order-success/${encodeURIComponent(order.orderNumber)}${order.accessKey ? `?key=${encodeURIComponent(order.accessKey)}` : ""}`,
    footnote: "You can follow the status of your request on your order page at any time."
  });
  jobs.push(sendMail(order.customerEmail, `Return request received \u2014 ${order.orderNumber} | LEVIX`, cust.html, cust.text));
  const owner = settings.supportEmail || env.ADMIN_EMAILS[0];
  if (owner) {
    const photos = r.photos.map((p) => `<a href="${SITE3}${esc4(p)}">${SITE3}${esc4(p)}</a>`).join("<br>");
    const html = `<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;color:#111">
<h2 style="margin:0 0 8px">New return request \u2014 ${esc4(order.orderNumber)}</h2>
<p><b>${esc4(order.customerName)}</b> \xB7 ${esc4(order.customerEmail)} \xB7 ${esc4(order.customerPhone || "")}</p>
<p><b>Reason:</b> ${esc4(reason)}<br><b>Wants:</b> ${r.resolution === "REFUND" ? "Refund" : "Replacement"}${r.refundUpi ? ` (UPI ${esc4(r.refundUpi)})` : ""}<br><b>Items:</b> ${esc4(items)}</p>
<p><b>Details:</b><br>${esc4(r.details).replace(/\n/g, "<br>")}</p>
${photos ? `<p><b>Photos:</b><br>${photos}</p>` : ""}
${r.videoUrl ? `<p><b>Unboxing video:</b> <a href="${SITE3}${esc4(r.videoUrl)}">${SITE3}${esc4(r.videoUrl)}</a></p>` : "<p><b>Unboxing video:</b> not uploaded</p>"}
<p><a href="${SITE3}/admin/returns" style="display:inline-block;background:#000;color:#fff;padding:12px 22px;text-decoration:none;font-weight:bold">Review in admin</a></p></div>`;
    const text = `New return request ${order.orderNumber}
${order.customerName} ${order.customerEmail} ${order.customerPhone}
Reason: ${reason}
Wants: ${r.resolution}
Items: ${items}
Details: ${r.details}
Review: ${SITE3}/admin/returns`;
    jobs.push(sendMail(owner, `\u21A9\uFE0F Return request ${order.orderNumber} \u2014 ${reason}`, html, text));
  }
  await Promise.allSettled(jobs);
}
async function notifyReturnUpdate(returnId) {
  const r = await prisma.returnRequest.findUnique({ where: { id: returnId }, include: { order: true } });
  if (!r) return;
  const order = r.order;
  const SITE3 = env.FRONTEND_URL || "https://thelevix.shop";
  const link = `${SITE3}/order-success/${encodeURIComponent(order.orderNumber)}${order.accessKey ? `?key=${encodeURIComponent(order.accessKey)}` : ""}`;
  const name = (order.customerName || "").trim().split(" ")[0] || "there";
  const replace = r.resolution === "REPLACEMENT";
  const bodies = {
    APPROVED: `Good news \u2014 your ${replace ? "replacement" : "refund"} request for order ${order.orderNumber} has been approved. We will arrange a pickup of the item (or contact you with the next step) shortly.`,
    REJECTED: `We have reviewed your request for order ${order.orderNumber} and unfortunately could not approve it.`,
    PICKED_UP: `We have collected the item from order ${order.orderNumber}. Once it reaches us and is checked, we will ${replace ? "ship your replacement" : "start your refund"}.`,
    COMPLETED: replace ? `Your replacement for order ${order.orderNumber} has been sent. Thank you for your patience!` : `Your refund for order ${order.orderNumber} has been processed. It usually shows in your account within 5\u20137 business days.`
  };
  const body = bodies[r.status];
  if (!body) return;
  const note = r.adminNote ? ` Note from LEVIX: ${r.adminNote}` : "";
  if (order.userId) {
    pushToUser(order.userId, { title: `Return update: ${STATUS_TEXT[r.status]}`, body: body + note, url: "/account/orders", tag: `return-${order.orderNumber}` }).catch(() => void 0);
  }
  if (!isMailConfigured()) return;
  const mail = brandedEmail({
    preheader: `Update on your request for order ${order.orderNumber}`,
    title: `Return ${STATUS_TEXT[r.status].toLowerCase()}`,
    greeting: `Hi ${name},`,
    body: body + note,
    button: "View request",
    link,
    footnote: "Questions? Just reply to this email."
  });
  await sendMail(order.customerEmail, `Return update \u2014 ${STATUS_TEXT[r.status]} \u2014 ${order.orderNumber} | LEVIX`, mail.html, mail.text);
}
async function listReturns(req, res) {
  const status = String(req.query.status || "OPEN").toUpperCase();
  const where = status === "ALL" ? {} : status === "OPEN" ? { status: { in: OPEN } } : { status };
  const [rows, counts] = await Promise.all([
    prisma.returnRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 200,
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            customerName: true,
            customerEmail: true,
            customerPhone: true,
            paymentMethod: true,
            paymentStatus: true,
            totalPaise: true,
            status: true,
            deliveredAt: true,
            updatedAt: true,
            refundStatus: true
          }
        }
      }
    }),
    prisma.returnRequest.groupBy({ by: ["status"], _count: { _all: true } })
  ]);
  res.set("Cache-Control", "no-store");
  res.json({
    returns: rows.map((r) => ({ ...r, order: { ...r.order, deliveredAt: deliveredTime(r.order) } })),
    counts: Object.fromEntries(counts.map((c) => [c.status, c._count._all]))
  });
}
var updateSchema = import_zod6.z.object({
  status: import_zod6.z.enum(["REQUESTED", "APPROVED", "REJECTED", "PICKED_UP", "COMPLETED"]).optional(),
  adminNote: import_zod6.z.string().max(2e3).optional()
});
async function updateReturn(req, res) {
  const data2 = updateSchema.parse(req.body);
  const before = await prisma.returnRequest.findUnique({ where: { id: req.params.id } });
  if (!before) throw new AppError("Request not found", 404);
  const updated = await prisma.returnRequest.update({
    where: { id: before.id },
    data: {
      ...data2.status ? { status: data2.status } : {},
      ...data2.adminNote !== void 0 ? { adminNote: data2.adminNote.trim() || null } : {}
    }
  });
  if (data2.status && data2.status !== before.status) notifyReturnUpdate(updated.id).catch((e) => console.error("Return update email failed:", e?.message || e));
  res.json({ request: updated });
}

// src/controllers/orderController.ts
init_orders();
var createOrderSchema = import_zod7.z.object({
  customerEmail: import_zod7.z.string().trim().toLowerCase().email("Enter a valid email address"),
  customerName: import_zod7.z.string().trim().min(2, "Enter your full name").max(100),
  customerPhone: addressSchema.shape.phone,
  shippingAddress: addressSchema.omit({ isDefault: true }),
  couponCode: import_zod7.z.string().trim().max(40).optional().or(import_zod7.z.literal("")),
  saveAddress: import_zod7.z.boolean().optional(),
  paymentMethod: import_zod7.z.enum(["ONLINE", "COD"]).default("ONLINE"),
  instagram: import_zod7.z.string().max(200).optional().nullable().transform(normalizeInstagram).refine((v) => v === null || INSTAGRAM_RE.test(v), "That Instagram ID doesn't look right. Use letters, numbers, dots or underscores."),
  // Map pin from "Use my current location" (optional) — helps the courier find the door.
  deliveryLocation: import_zod7.z.object({
    lat: import_zod7.z.number().min(6).max(37.6),
    lng: import_zod7.z.number().min(68).max(97.5),
    accuracy: import_zod7.z.number().min(0).max(1e5).optional()
  }).optional().nullable().catch(null)
});
async function validateCoupon(req, res) {
  const { code } = import_zod7.z.object({ code: import_zod7.z.string().trim().min(1).max(40) }).parse(req.body);
  const cart = await resolveCart(req.user?.id, getAnonymousToken(req));
  const formatted = await formatCart(cart);
  if (formatted.items.length === 0) throw new AppError("Your bag is empty", 400);
  const result = await evaluateCoupon(code, formatted.subtotalPaise);
  res.json(result);
}
async function saveCheckoutAddress(req, data2) {
  if (req.user && data2.instagram) {
    await prisma.user.update({ where: { id: req.user.id }, data: { instagram: data2.instagram } }).catch(() => void 0);
  }
  if (!req.user || !data2.saveAddress) return;
  const existing = await prisma.address.findFirst({
    where: { userId: req.user.id, line1: data2.shippingAddress.line1, postalCode: data2.shippingAddress.postalCode }
  });
  if (existing) return;
  const count = await prisma.address.count({ where: { userId: req.user.id } });
  if (count < 10) {
    await prisma.address.create({ data: { ...data2.shippingAddress, userId: req.user.id, isDefault: count === 0 } }).catch(() => void 0);
  }
}
async function createOrder(req, res) {
  const data2 = createOrderSchema.parse(req.body);
  const isCod = data2.paymentMethod === "COD";
  if (!isCod && !isRazorpayConfigured()) {
    throw new AppError("Online payments are temporarily unavailable. Please try again shortly.", 503);
  }
  const cart = await resolveCart(req.user?.id, getAnonymousToken(req));
  const items = cart.items.filter((i) => i.variant?.product?.isActive);
  if (items.length === 0) throw new AppError("Your bag is empty", 400);
  let subtotalPaise = 0;
  for (const item of items) {
    if (item.quantity > item.variant.stockQuantity) {
      throw new AppError(
        item.variant.stockQuantity <= 0 ? `${item.variant.product.name} (${[item.variant.color, item.variant.size].filter(Boolean).join(" / ")}) just sold out. Please remove it from your bag.` : `Only ${item.variant.stockQuantity} left of ${item.variant.product.name} (${[item.variant.color, item.variant.size].filter(Boolean).join(" / ")}). Please update your bag.`,
        409
      );
    }
    subtotalPaise += (item.variant.product.basePrice + item.variant.priceDelta) * item.quantity;
  }
  let discountPaise = 0;
  let couponCode = null;
  if (data2.couponCode) {
    const coupon = await evaluateCoupon(data2.couponCode, subtotalPaise);
    discountPaise = coupon.discountPaise;
    couponCode = coupon.code;
  }
  const settings = await getSettings();
  const shippingPaise = calculateShippingPaise(subtotalPaise, settings);
  let codFeePaise = 0;
  if (isCod) {
    if (!settings.codEnabled) throw new AppError("Cash on Delivery is not available right now. Please pay online.", 400);
    codFeePaise = Math.max(0, Math.round((settings.codFee || 0) * 100));
  }
  const totalPaise = Math.max(0, subtotalPaise - discountPaise) + shippingPaise + codFeePaise;
  if (totalPaise < 100) throw new AppError("Order total must be at least Rs. 1", 400);
  if (isCod && settings.codMaxOrder > 0 && totalPaise > settings.codMaxOrder * 100) {
    throw new AppError(`Cash on Delivery is available for orders up to Rs. ${settings.codMaxOrder.toLocaleString("en-IN")}. Please pay online.`, 400);
  }
  const orderNumber = generateOrderNumber();
  const accessKey = generateAccessKey();
  const itemRows = items.map((item) => {
    const unit = item.variant.product.basePrice + item.variant.priceDelta;
    return {
      productId: item.variant.product.id,
      variantId: item.variantId,
      productName: item.variant.product.name,
      productSlug: item.variant.product.slug,
      size: item.variant.size,
      color: item.variant.color,
      unitPricePaise: unit,
      quantity: item.quantity,
      subtotalPaise: unit * item.quantity,
      imageUrl: imageForColor(item.variant.product.images, item.variant.color)
    };
  });
  const baseOrder = {
    orderNumber,
    accessKey,
    userId: req.user?.id || null,
    cartId: cart.id,
    customerEmail: data2.customerEmail,
    customerName: data2.customerName,
    customerPhone: data2.customerPhone,
    instagram: data2.instagram,
    shippingAddressSnapshot: {
      ...data2.shippingAddress,
      phone: data2.shippingAddress.phone,
      ...data2.deliveryLocation ? { geo: { lat: +data2.deliveryLocation.lat.toFixed(6), lng: +data2.deliveryLocation.lng.toFixed(6), accuracy: data2.deliveryLocation.accuracy ? Math.round(data2.deliveryLocation.accuracy) : void 0 } } : {}
    },
    subtotalPaise,
    shippingPaise,
    discountPaise,
    totalPaise,
    couponCode
  };
  if (isCod) {
    const order2 = await prisma.$transaction(
      async (tx) => {
        const created = await tx.order.create({
          data: {
            ...baseOrder,
            paymentMethod: "COD",
            codFeePaise,
            status: import_client7.OrderStatus.PROCESSING,
            paymentStatus: import_client7.PaymentStatus.PENDING,
            stockDeducted: true,
            items: { create: itemRows }
          }
        });
        for (const row of itemRows) {
          if (!row.variantId) continue;
          const dec = await tx.productVariant.updateMany({
            where: { id: row.variantId, stockQuantity: { gte: row.quantity } },
            data: { stockQuantity: { decrement: row.quantity } }
          });
          if (dec.count === 0) {
            throw new AppError(`${row.productName} (${[row.color, row.size].filter(Boolean).join(" / ")}) just sold out. Please update your bag.`, 409);
          }
        }
        if (couponCode && !await claimCoupon(tx, couponCode)) {
          throw new AppError("This coupon has reached its usage limit", 400);
        }
        await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
        return created;
      },
      { timeout: 2e4, maxWait: 1e4 }
    );
    await saveCheckoutAddress(req, data2);
    notifyOrder(order2.id);
    res.status(201).json({
      order: { id: order2.id, orderNumber: order2.orderNumber, totalPaise: order2.totalPaise, customerEmail: order2.customerEmail, customerName: order2.customerName },
      accessKey,
      paymentMethod: "COD"
    });
    return;
  }
  let rzpOrder;
  try {
    rzpOrder = await getRazorpay().orders.create({
      amount: totalPaise,
      currency: "INR",
      receipt: orderNumber,
      notes: { orderNumber, customerEmail: data2.customerEmail }
    });
  } catch (err) {
    console.error("Razorpay order creation failed:", err?.statusCode, err?.error || err?.message || err);
    const rejected = err?.statusCode === 401;
    throw new AppError(
      rejected ? "Online payments are being set up and are not available right now. Please try again later. (code RZP-401)" : "Could not start the payment. Please try again in a moment.",
      rejected ? 503 : 502
    );
  }
  const order = await prisma.order.create({
    data: {
      ...baseOrder,
      paymentMethod: "ONLINE",
      status: import_client7.OrderStatus.PENDING,
      paymentStatus: import_client7.PaymentStatus.PENDING,
      razorpayOrderId: rzpOrder.id,
      items: { create: itemRows }
    },
    include: { items: true }
  });
  await saveCheckoutAddress(req, data2);
  res.status(201).json({
    order: {
      id: order.id,
      orderNumber: order.orderNumber,
      totalPaise: order.totalPaise,
      customerEmail: order.customerEmail,
      customerName: order.customerName
    },
    accessKey,
    razorpayOrderId: rzpOrder.id,
    amountPaise: totalPaise,
    currency: "INR",
    keyId: env.RAZORPAY_KEY_ID
  });
}
async function getUserOrders(req, res) {
  if (!req.user) throw new AppError("Please sign in to continue.", 401);
  const orders = await prisma.order.findMany({
    where: {
      AND: [
        { OR: [{ userId: req.user.id }, { customerEmail: req.user.email }] },
        { OR: [{ paymentStatus: { in: [import_client7.PaymentStatus.PAID, import_client7.PaymentStatus.REFUNDED] } }, { paymentMethod: "COD" }] }
      ]
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { items: true, returns: { orderBy: { createdAt: "desc" } } }
  });
  res.set("Cache-Control", "no-store");
  res.json({ orders: orders.map(({ accessKey, adminNotes, cartId, returns, ...o }) => ({ ...o, ...returnInfo({ ...o, returns }) })) });
}
async function getOrderByNumber(req, res) {
  const { orderNumber } = req.params;
  const key = typeof req.query.key === "string" ? req.query.key : void 0;
  const order = await prisma.order.findUnique({ where: { orderNumber }, include: { items: true, returns: { orderBy: { createdAt: "desc" } } } });
  if (!order) throw new AppError("Order not found", 404);
  const isOwner = req.user && (order.userId === req.user.id || order.customerEmail === req.user.email || req.user.role === import_client7.Role.ADMIN);
  if (!isOwner && !safeEqual(key, order.accessKey)) {
    throw new AppError("Order not found", 404);
  }
  const { accessKey, adminNotes, cartId, returns, ...publicOrder } = order;
  res.set("Cache-Control", "no-store");
  res.json({ order: { ...publicOrder, ...returnInfo(order), shippingAddress: formatAddress(order.shippingAddressSnapshot) } });
}
async function trackOrder(req, res) {
  const { orderNumber, email } = import_zod7.z.object({ orderNumber: import_zod7.z.string().trim().min(5).max(40), email: import_zod7.z.string().trim().toLowerCase().email() }).parse(req.body);
  const order = await prisma.order.findUnique({
    where: { orderNumber: orderNumber.toUpperCase() },
    include: { items: { select: { quantity: true } } }
  });
  if (!order || order.customerEmail.toLowerCase() !== email) {
    throw new AppError("No order found with that number and email", 404);
  }
  res.set("Cache-Control", "no-store");
  res.json({
    order: {
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      courier: order.courier,
      trackingNumber: order.trackingNumber,
      refundStatus: order.refundStatus,
      refundAmountPaise: order.refundAmountPaise,
      refundedAt: order.refundedAt,
      createdAt: order.createdAt,
      itemCount: order.items.reduce((a, i) => a + i.quantity, 0)
    }
  });
}

// src/routes/orderRoutes.ts
var router5 = (0, import_express5.Router)();
router5.post("/", checkoutRateLimiter, optionalAuth, asyncHandler(createOrder));
router5.post("/validate-coupon", checkoutRateLimiter, optionalAuth, asyncHandler(validateCoupon));
router5.post("/track", checkoutRateLimiter, asyncHandler(trackOrder));
router5.get("/my-orders", verifyFirebaseToken, asyncHandler(getUserOrders));
router5.get("/:orderNumber", optionalAuth, asyncHandler(getOrderByNumber));
var orderRoutes_default = router5;

// src/routes/paymentRoutes.ts
var import_express6 = require("express");
init_errorHandler();

// src/controllers/paymentController.ts
var import_zod8 = require("zod");
var import_client9 = require("@prisma/client");
init_db();
init_env();
init_errorHandler();
init_orders();

// src/services/refunds.ts
var import_client8 = require("@prisma/client");
init_db();
init_errorHandler();
init_push();
var REFUND = {
  REQUESTING: "REQUESTING",
  // we are talking to Razorpay right now (guards against double clicks)
  PROCESSING: "PROCESSING",
  // Razorpay accepted it; money is on its way (normal speed ≈ 5–7 working days)
  PROCESSED: "PROCESSED",
  // money sent back to the customer's original payment method
  FAILED: "FAILED"
  // Razorpay refused / failed — can be retried
};
function razorpayError(err) {
  const d = err?.error?.description || err?.error?.reason || err?.message || "Razorpay could not process the refund";
  return String(d).slice(0, 280);
}
async function refundOrder(orderId) {
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { payment: true } });
  if (!order) throw new AppError("Order not found", 404);
  if (order.paymentMethod === "COD") throw new AppError("Cash on Delivery orders are refunded by you directly (cash/UPI), not through Razorpay.", 400);
  if (order.paymentStatus !== import_client8.PaymentStatus.PAID && order.paymentStatus !== import_client8.PaymentStatus.REFUNDED) {
    throw new AppError("This order was never paid online, so there is nothing to refund.", 400);
  }
  if (order.refundStatus === REFUND.PROCESSED || order.paymentStatus === import_client8.PaymentStatus.REFUNDED) {
    throw new AppError("This order has already been refunded.", 400);
  }
  if (order.refundStatus === REFUND.PROCESSING) throw new AppError("A refund for this order is already on its way.", 400);
  if (order.refundStatus === REFUND.REQUESTING) throw new AppError("A refund for this order is being sent right now \u2014 please wait a moment.", 409);
  const paymentId = order.payment?.razorpayPaymentId;
  if (!paymentId) throw new AppError("No Razorpay payment ID is saved for this order. Refund it from the Razorpay dashboard instead.", 400);
  if (!isRazorpayConfigured()) throw new AppError("Razorpay keys are not configured on the server.", 503);
  const amount = order.payment?.amountPaise || order.totalPaise;
  if (!amount || amount < 100) throw new AppError("Refund amount is too small (Razorpay minimum is \u20B91).", 400);
  const lock = await prisma.order.updateMany({
    where: { id: order.id, OR: [{ refundStatus: null }, { refundStatus: REFUND.FAILED }] },
    data: { refundStatus: REFUND.REQUESTING, refundError: null, refundRequestedAt: /* @__PURE__ */ new Date() }
  });
  if (lock.count !== 1) throw new AppError("A refund for this order is already in progress.", 409);
  let refund;
  try {
    refund = await getRazorpay().payments.refund(paymentId, {
      amount,
      speed: "normal",
      receipt: order.orderNumber.slice(0, 40),
      notes: { order_number: order.orderNumber, reason: "Order cancelled by LEVIX" }
    });
  } catch (err) {
    const message = razorpayError(err);
    if (/fully refunded|already been refunded|refunded fully/i.test(message)) {
      const done = await prisma.order.update({
        where: { id: order.id },
        data: { refundStatus: REFUND.PROCESSED, refundAmountPaise: amount, refundedAt: /* @__PURE__ */ new Date(), paymentStatus: import_client8.PaymentStatus.REFUNDED, status: import_client8.OrderStatus.CANCELLED }
      });
      await prisma.payment.updateMany({ where: { orderId: order.id }, data: { status: import_client8.PaymentStatus.REFUNDED } });
      broadcastChange("orders");
      return { order: done, refund: null, alreadyRefunded: true };
    }
    await prisma.order.update({ where: { id: order.id }, data: { refundStatus: REFUND.FAILED, refundError: message } });
    broadcastChange("orders");
    throw new AppError(`Refund failed: ${message}`, 502);
  }
  const processed = refund?.status === "processed";
  const updated = await prisma.order.update({
    where: { id: order.id },
    data: {
      refundId: String(refund?.id || "").slice(0, 40) || null,
      refundAmountPaise: Number(refund?.amount) || amount,
      refundStatus: processed ? REFUND.PROCESSED : REFUND.PROCESSING,
      refundError: null,
      ...processed ? { refundedAt: /* @__PURE__ */ new Date(), paymentStatus: import_client8.PaymentStatus.REFUNDED } : {},
      // A refunded order is always a cancelled order.
      ...order.status !== import_client8.OrderStatus.CANCELLED ? { status: import_client8.OrderStatus.CANCELLED } : {}
    }
  });
  if (processed) await prisma.payment.updateMany({ where: { orderId: order.id }, data: { status: import_client8.PaymentStatus.REFUNDED } });
  notifyOrderPush(order.id, processed ? "refunded" : "refund_started");
  broadcastChange("orders");
  return { order: updated, refund, alreadyRefunded: false };
}
async function handleRefundWebhook(event, refundEntity) {
  const paymentId = refundEntity?.payment_id;
  if (!paymentId) return;
  const payment = await prisma.payment.findFirst({ where: { razorpayPaymentId: paymentId }, select: { orderId: true } });
  if (!payment) return;
  const order = await prisma.order.findUnique({ where: { id: payment.orderId } });
  if (!order) return;
  const base = {
    refundId: order.refundId || String(refundEntity.id || "").slice(0, 40) || null,
    refundAmountPaise: Number(refundEntity.amount) || order.refundAmountPaise || order.totalPaise
  };
  if (event === "refund.processed") {
    if (order.refundStatus === REFUND.PROCESSED) return;
    await prisma.order.update({
      where: { id: order.id },
      data: {
        ...base,
        refundStatus: REFUND.PROCESSED,
        refundError: null,
        refundedAt: /* @__PURE__ */ new Date(),
        paymentStatus: import_client8.PaymentStatus.REFUNDED,
        ...order.status !== import_client8.OrderStatus.CANCELLED ? { status: import_client8.OrderStatus.CANCELLED } : {}
      }
    });
    await prisma.payment.updateMany({ where: { orderId: order.id }, data: { status: import_client8.PaymentStatus.REFUNDED } });
    notifyOrderPush(order.id, "refunded");
  } else if (event === "refund.failed") {
    if (order.refundStatus === REFUND.PROCESSED) return;
    await prisma.order.update({
      where: { id: order.id },
      data: { ...base, refundStatus: REFUND.FAILED, refundError: String(refundEntity?.error_description || "Refund failed at the bank").slice(0, 280) }
    });
  } else if (event === "refund.created") {
    if (order.refundStatus === REFUND.PROCESSED || order.refundStatus === REFUND.PROCESSING) return;
    await prisma.order.update({ where: { id: order.id }, data: { ...base, refundStatus: REFUND.PROCESSING, refundRequestedAt: order.refundRequestedAt || /* @__PURE__ */ new Date() } });
  } else return;
  broadcastChange("orders");
}

// src/controllers/paymentController.ts
var verifySchema = import_zod8.z.object({
  orderNumber: import_zod8.z.string().min(5).max(40),
  razorpayOrderId: import_zod8.z.string().min(5).max(60),
  razorpayPaymentId: import_zod8.z.string().min(5).max(60),
  razorpaySignature: import_zod8.z.string().min(10).max(200)
});
async function verifyPayment(req, res) {
  const { orderNumber, razorpayOrderId, razorpayPaymentId, razorpaySignature } = verifySchema.parse(req.body);
  const order = await prisma.order.findUnique({ where: { orderNumber } });
  if (!order) throw new AppError("Order not found", 404);
  if (!order.razorpayOrderId || order.razorpayOrderId !== razorpayOrderId) {
    throw new AppError("Payment does not match this order", 400);
  }
  if (!verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature)) {
    await prisma.payment.upsert({
      where: { orderId: order.id },
      update: { status: import_client9.PaymentStatus.FAILED, razorpayPaymentId },
      create: {
        orderId: order.id,
        amountPaise: order.totalPaise,
        razorpayOrderId,
        razorpayPaymentId,
        status: import_client9.PaymentStatus.FAILED
      }
    }).catch(() => void 0);
    throw new AppError("Payment verification failed. If money was deducted it will be refunded automatically.", 400);
  }
  if (order.paymentStatus !== import_client9.PaymentStatus.PAID) {
    try {
      const rzp = getRazorpay();
      const payment = await rzp.payments.fetch(razorpayPaymentId);
      if (payment.order_id !== razorpayOrderId || Number(payment.amount) !== order.totalPaise) {
        throw new AppError("Payment amount mismatch. Please contact support.", 400);
      }
      if (payment.status === "authorized") {
        await rzp.payments.capture(razorpayPaymentId, order.totalPaise, "INR");
      }
    } catch (err) {
      if (err instanceof AppError) throw err;
      console.warn("Razorpay payment fetch/capture warning:", err?.error?.description || err?.message);
    }
    await markOrderPaid(order.id, {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      amountPaise: order.totalPaise
    });
  }
  res.json({ success: true, orderNumber: order.orderNumber });
}
async function handleWebhook(req, res) {
  if (!env.RAZORPAY_WEBHOOK_SECRET) {
    console.warn("Razorpay webhook received but RAZORPAY_WEBHOOK_SECRET is not configured \u2014 ignoring.");
    res.status(503).json({ error: "Webhook not configured" });
    return;
  }
  const signature = req.headers["x-razorpay-signature"];
  if (!signature || !req.rawBody || !verifyWebhookSignature(req.rawBody, signature)) {
    res.status(400).json({ error: "Invalid webhook signature" });
    return;
  }
  const event = req.body?.event;
  if (typeof event === "string" && event.startsWith("refund.")) {
    try {
      await handleRefundWebhook(event, req.body?.payload?.refund?.entity);
    } catch (err) {
      console.error("Refund webhook error:", err?.message || err);
    }
    res.json({ status: "ok" });
    return;
  }
  const paymentEntity = req.body?.payload?.payment?.entity;
  const rzpOrderId = paymentEntity?.order_id || req.body?.payload?.order?.entity?.id;
  if (rzpOrderId) {
    const order = await prisma.order.findUnique({ where: { razorpayOrderId: rzpOrderId } });
    if (order) {
      if ((event === "payment.captured" || event === "order.paid") && paymentEntity) {
        if (Number(paymentEntity.amount) === order.totalPaise) {
          await markOrderPaid(order.id, {
            razorpayOrderId: rzpOrderId,
            razorpayPaymentId: paymentEntity.id,
            amountPaise: Number(paymentEntity.amount),
            rawPayload: req.body.payload
          });
        } else {
          console.error(`Webhook amount mismatch for ${order.orderNumber}: ${paymentEntity.amount} vs ${order.totalPaise}`);
        }
      } else if (event === "payment.failed" && order.paymentStatus !== import_client9.PaymentStatus.PAID && paymentEntity) {
        await prisma.payment.upsert({
          where: { orderId: order.id },
          update: { status: import_client9.PaymentStatus.FAILED, razorpayPaymentId: paymentEntity.id },
          create: {
            orderId: order.id,
            amountPaise: order.totalPaise,
            razorpayOrderId: rzpOrderId,
            razorpayPaymentId: paymentEntity.id,
            status: import_client9.PaymentStatus.FAILED
          }
        }).catch(() => void 0);
      }
    }
  }
  res.json({ status: "ok" });
}

// src/routes/paymentRoutes.ts
var router6 = (0, import_express6.Router)();
router6.post("/verify", checkoutRateLimiter, asyncHandler(verifyPayment));
router6.post("/webhook", asyncHandler(handleWebhook));
var paymentRoutes_default = router6;

// src/routes/adminRoutes.ts
var import_express7 = __toESM(require("express"), 1);
init_errorHandler();

// src/utils/zodPatch.ts
var import_zod9 = require("zod");
function patchSchema(schema) {
  const shape = {};
  for (const [key, field] of Object.entries(schema.shape)) {
    let inner = field;
    while (inner instanceof import_zod9.z.ZodDefault) inner = inner.unwrap();
    shape[key] = inner.optional();
  }
  return import_zod9.z.object(shape);
}

// src/controllers/adminController.ts
var import_zod10 = require("zod");
var import_client10 = require("@prisma/client");
init_db();
init_errorHandler();
init_store();
init_push();
init_orders();
var COUNTED_ORDER = {
  status: { in: [import_client10.OrderStatus.PAID, import_client10.OrderStatus.PROCESSING, import_client10.OrderStatus.SHIPPED, import_client10.OrderStatus.DELIVERED, import_client10.OrderStatus.PENDING] },
  paymentStatus: { not: import_client10.PaymentStatus.REFUNDED },
  OR: [{ paymentStatus: import_client10.PaymentStatus.PAID }, { paymentMethod: "COD" }]
};
async function getDashboardMetrics(_req, res) {
  const startOfToday = /* @__PURE__ */ new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const [paidAgg, todayAgg, paidOrders, toFulfil, totalCustomers, totalProducts, lowStockVariants, recentOrders, subscribers] = await Promise.all([
    prisma.order.aggregate({ where: { paymentStatus: import_client10.PaymentStatus.PAID }, _sum: { totalPaise: true } }),
    prisma.order.aggregate({
      where: { paymentStatus: import_client10.PaymentStatus.PAID, paidAt: { gte: startOfToday } },
      _sum: { totalPaise: true },
      _count: true
    }),
    prisma.order.count({ where: { paymentStatus: import_client10.PaymentStatus.PAID } }),
    prisma.order.count({ where: { status: { in: [import_client10.OrderStatus.PAID, import_client10.OrderStatus.PROCESSING] } } }),
    prisma.user.count({ where: { role: import_client10.Role.CUSTOMER } }),
    prisma.product.count({ where: { isActive: true } }),
    prisma.productVariant.findMany({
      where: { stockQuantity: { lte: 5 }, product: { isActive: true } },
      orderBy: { stockQuantity: "asc" },
      include: { product: { select: { name: true, slug: true } } },
      take: 20
    }),
    prisma.order.findMany({
      where: { paymentStatus: import_client10.PaymentStatus.PAID },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { items: true }
    }),
    prisma.subscriber.count()
  ]);
  const totalRevenuePaise = paidAgg._sum.totalPaise || 0;
  res.set("Cache-Control", "no-store");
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
async function getAllOrders(req, res) {
  const status = typeof req.query.status === "string" ? req.query.status : void 0;
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const includeUnpaid = req.query.includeUnpaid === "true";
  const page = Math.max(1, parseInt(String(req.query.page || "1"), 10) || 1);
  const take = Math.min(200, Math.max(1, parseInt(String(req.query.limit || "100"), 10) || 100));
  const where = {};
  if (status && status !== "ALL" && Object.values(import_client10.OrderStatus).includes(status)) {
    where.status = status;
  } else if (!includeUnpaid) {
    where.NOT = { status: import_client10.OrderStatus.PENDING, paymentStatus: { not: import_client10.PaymentStatus.PAID } };
  }
  if (search) {
    where.OR = [
      { orderNumber: { contains: search } },
      { customerName: { contains: search } },
      { customerEmail: { contains: search } },
      { customerPhone: { contains: search } },
      { instagram: { contains: search.replace(/^@/, "").toLowerCase() } }
    ];
  }
  const [total, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * take,
      take,
      include: { items: true, payment: { select: { razorpayPaymentId: true, status: true } } }
    })
  ]);
  const handles = [...new Set(orders.map((o) => o.instagram).filter(Boolean))];
  const igCounts = /* @__PURE__ */ new Map();
  if (handles.length) {
    const rows = await prisma.order.groupBy({ by: ["instagram"], where: { instagram: { in: handles }, ...COUNTED_ORDER }, _count: { _all: true } });
    rows.forEach((r) => r.instagram && igCounts.set(r.instagram, r._count._all));
  }
  res.set("Cache-Control", "no-store");
  res.json({
    orders: orders.map(({ accessKey, ...o }) => ({
      ...o,
      instagramOrderCount: o.instagram ? igCounts.get(o.instagram) || 0 : 0,
      shippingAddress: formatAddress(o.shippingAddressSnapshot)
    })),
    pagination: { page, limit: take, total, totalPages: Math.ceil(total / take) }
  });
}
var updateOrderSchema = import_zod10.z.object({
  status: import_zod10.z.nativeEnum(import_client10.OrderStatus).optional(),
  courier: import_zod10.z.string().trim().max(100).optional(),
  trackingNumber: import_zod10.z.string().trim().max(100).optional(),
  adminNotes: import_zod10.z.string().max(5e3).optional(),
  markCodPaid: import_zod10.z.boolean().optional()
});
async function updateOrder(req, res) {
  const data2 = updateOrderSchema.parse(req.body);
  const order = await prisma.order.findUnique({ where: { id: req.params.id }, include: { items: true } });
  if (!order) throw new AppError("Order not found", 404);
  if (data2.status && data2.status !== import_client10.OrderStatus.CANCELLED && order.refundStatus && order.refundStatus !== "FAILED") {
    throw new AppError("This order has been refunded, so it must stay Cancelled.", 400);
  }
  if (data2.status && data2.status !== import_client10.OrderStatus.CANCELLED && data2.status !== import_client10.OrderStatus.PENDING) {
    if (order.paymentStatus !== import_client10.PaymentStatus.PAID && order.paymentMethod !== "COD") {
      throw new AppError("This order has not been paid yet, so it cannot be moved to fulfilment", 400);
    }
  }
  if (data2.markCodPaid) {
    if (order.paymentMethod !== "COD") throw new AppError("Only Cash on Delivery orders can be marked as paid here", 400);
    if (order.status === import_client10.OrderStatus.CANCELLED) throw new AppError("This order is cancelled", 400);
  }
  const updated = await prisma.$transaction(async (tx) => {
    if (data2.status === import_client10.OrderStatus.CANCELLED && order.status !== import_client10.OrderStatus.CANCELLED && order.stockDeducted) {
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
        ...data2.status ? { status: data2.status } : {},
        ...data2.status === import_client10.OrderStatus.DELIVERED && order.status !== import_client10.OrderStatus.DELIVERED ? { deliveredAt: /* @__PURE__ */ new Date() } : {},
        ...data2.status === import_client10.OrderStatus.CANCELLED && order.stockDeducted ? { stockDeducted: false } : {},
        ...data2.courier !== void 0 ? { courier: data2.courier || null } : {},
        ...data2.trackingNumber !== void 0 ? { trackingNumber: data2.trackingNumber || null } : {},
        ...data2.adminNotes !== void 0 ? { adminNotes: data2.adminNotes || null } : {},
        ...data2.markCodPaid && order.paymentStatus !== import_client10.PaymentStatus.PAID ? { paymentStatus: import_client10.PaymentStatus.PAID, paidAt: /* @__PURE__ */ new Date() } : {}
      },
      include: { items: true }
    });
  });
  if (data2.status && data2.status !== order.status) {
    if (data2.status === import_client10.OrderStatus.SHIPPED) notifyOrderPush(order.id, "shipped");
    else if (data2.status === import_client10.OrderStatus.DELIVERED) notifyOrderPush(order.id, "delivered");
  }
  const { accessKey, ...o } = updated;
  res.json({ order: { ...o, shippingAddress: formatAddress(o.shippingAddressSnapshot) } });
}
async function deleteOrder(req, res) {
  const order = await prisma.order.findUnique({ where: { id: req.params.id }, include: { items: true } });
  if (!order) throw new AppError("Order not found", 404);
  const testConfirmed = req.query.test === "1";
  if (order.paymentStatus === import_client10.PaymentStatus.PAID && !testConfirmed) {
    throw new AppError("Paid orders are kept for your records. If this was a TEST order, confirm it as a test order to delete it.", 400);
  }
  const shipped = ["SHIPPED", "DELIVERED"].includes(String(order.status));
  await prisma.$transaction(async (tx) => {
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
var imageUrl = import_zod10.z.string().trim().max(2e3).refine((v) => /^https?:\/\//i.test(v) || /^\/media\/[0-9a-f-]{36}\.[a-z]+(#lx=[\d.,]+)?$/i.test(v), "Each image must be uploaded or be a full https:// link");
var imageSchema = import_zod10.z.object({
  url: imageUrl,
  altText: import_zod10.z.string().max(200).optional().nullable(),
  color: import_zod10.z.string().trim().max(40).optional().nullable(),
  gender: import_zod10.z.enum(["MEN", "WOMEN", "BOTH"]).optional().nullable(),
  isCover: import_zod10.z.boolean().optional(),
  sortOrder: import_zod10.z.number().int().optional()
});
var variantSchema = import_zod10.z.object({
  size: import_zod10.z.string().trim().min(1).max(10),
  color: import_zod10.z.string().trim().max(40).optional().nullable(),
  colorHex: import_zod10.z.string().trim().regex(/^#[0-9a-f]{6}$/i, "Colour code must look like #1A2B3C").optional().nullable().or(import_zod10.z.literal("")),
  stockQuantity: import_zod10.z.number().int().min(0).max(1e5),
  priceDelta: import_zod10.z.number().int().default(0)
});
var productSchema = import_zod10.z.object({
  name: import_zod10.z.string().trim().min(2).max(190),
  slug: import_zod10.z.string().trim().max(120).optional(),
  description: import_zod10.z.string().trim().min(5, "Description must be at least 5 characters").max(2e4),
  details: import_zod10.z.string().max(2e4).optional().nullable(),
  fabricCare: import_zod10.z.string().max(2e4).optional().nullable(),
  fitGuide: import_zod10.z.string().max(2e4).optional().nullable(),
  basePrice: import_zod10.z.number().int().positive("Price must be more than 0"),
  comparePrice: import_zod10.z.number().int().positive().optional().nullable(),
  categoryId: import_zod10.z.string().max(120).optional().nullable(),
  categoryName: import_zod10.z.string().max(120).optional().nullable(),
  isFeatured: import_zod10.z.boolean().default(false),
  isActive: import_zod10.z.boolean().default(true),
  colorGroup: import_zod10.z.string().trim().max(30).optional().nullable().transform((v) => v ? v.toUpperCase() : null),
  gender: import_zod10.z.enum(["MEN", "WOMEN", "UNISEX"]).default("UNISEX"),
  collectionIds: import_zod10.z.array(import_zod10.z.string().max(64)).max(50).optional(),
  images: import_zod10.z.array(imageSchema).min(1, "Add at least one product image").max(60),
  variants: import_zod10.z.array(variantSchema).min(1, "Add at least one size").max(200)
});
async function resolveCategoryId(categoryId, categoryName) {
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
function normaliseImages(images, productGender) {
  return images.map((img, idx) => ({
    url: img.url,
    altText: img.altText || null,
    color: img.color?.trim() || null,
    // Photo tags only matter for tees sold to both men & women; a Men-only or Women-only product's photos follow the product.
    gender: productGender === "MEN" || productGender === "WOMEN" ? productGender : img.gender || null,
    sortOrder: idx,
    isCover: idx === 0
  }));
}
var variantKey = (color, size) => `${(color || "").trim().toLowerCase()}|${size.trim().toUpperCase()}`;
function buildSku(slug, size, color) {
  const c = color ? `-${color.toUpperCase().replace(/[^A-Z0-9]+/g, "")}` : "";
  return `${slug.toUpperCase()}${c}-${size.toUpperCase()}`.slice(0, 180);
}
function dedupeVariants(variants) {
  const map = /* @__PURE__ */ new Map();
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
async function loadAdminProduct(id) {
  const p = await prisma.product.findUnique({
    where: { id },
    include: { ...productFullInclude, collections: { select: { collectionId: true } } }
  });
  return p ? { ...p, collectionIds: p.collections.map((c) => c.collectionId) } : p;
}
async function setProductCollections(productId, collectionIds) {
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
async function reorderProducts(req, res) {
  const { ids } = import_zod10.z.object({ ids: import_zod10.z.array(import_zod10.z.string().min(1).max(64)).min(1).max(2e3) }).parse(req.body);
  const unique = [...new Set(ids)];
  await prisma.$transaction(unique.map((id, i) => prisma.product.updateMany({ where: { id }, data: { position: i + 1 } })));
  res.json({ success: true, count: unique.length });
}
async function pinProduct(req, res) {
  const { pinned } = import_zod10.z.object({ pinned: import_zod10.z.boolean() }).parse(req.body);
  const product = await prisma.product.update({ where: { id: req.params.id }, data: { pinned }, select: { id: true, pinned: true } });
  res.json({ product });
}
async function recountSales(_req, res) {
  const { recomputeSalesScores: recomputeSalesScores2 } = await Promise.resolve().then(() => (init_bestsellers(), bestsellers_exports));
  const changed = await recomputeSalesScores2();
  res.json({ success: true, changed });
}
async function reorderCategories(req, res) {
  const { ids } = import_zod10.z.object({ ids: import_zod10.z.array(import_zod10.z.string().min(1).max(64)).min(1).max(500) }).parse(req.body);
  await prisma.$transaction([...new Set(ids)].map((id, i) => prisma.category.updateMany({ where: { id }, data: { sortOrder: i } })));
  res.json({ success: true });
}
async function getAdminProducts(req, res) {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const products = await prisma.product.findMany({
    where: search ? { OR: [{ name: { contains: search } }, { slug: { contains: search } }] } : {},
    orderBy: [{ position: "asc" }, { isFeatured: "desc" }, { createdAt: "desc" }],
    take: 500,
    include: { ...productFullInclude, collections: { select: { collectionId: true } } }
  });
  res.set("Cache-Control", "no-store");
  res.json({
    products: products.map((p) => ({ ...serializeProduct(p), collectionIds: p.collections.map((c) => c.collectionId) }))
  });
}
async function createProduct(req, res) {
  const data2 = productSchema.parse(req.body);
  const slug = slugify(data2.slug || data2.name);
  if (!slug) throw new AppError("Please enter a valid product name", 400);
  if (data2.comparePrice && data2.comparePrice <= data2.basePrice) data2.comparePrice = null;
  const categoryId = await resolveCategoryId(data2.categoryId, data2.categoryName);
  const variants = dedupeVariants(data2.variants);
  const product = await prisma.product.create({
    data: {
      name: data2.name,
      slug,
      description: data2.description,
      details: data2.details || null,
      fabricCare: data2.fabricCare || null,
      fitGuide: data2.fitGuide || null,
      basePrice: data2.basePrice,
      comparePrice: data2.comparePrice || null,
      isFeatured: data2.isFeatured,
      isActive: data2.isActive,
      colorGroup: data2.colorGroup || null,
      gender: data2.gender,
      categoryId,
      images: { create: normaliseImages(data2.images, data2.gender) },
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
  if (data2.collectionIds?.length) await setProductCollections(product.id, data2.collectionIds);
  res.status(201).json({ product: serializeProduct(await loadAdminProduct(product.id)) });
}
async function updateProduct(req, res) {
  const { id } = req.params;
  const data2 = patchSchema(productSchema).parse(req.body);
  const existing = await prisma.product.findUnique({ where: { id }, include: { variants: true } });
  if (!existing) throw new AppError("Product not found", 404);
  const slug = data2.slug !== void 0 || data2.name !== void 0 ? slugify(data2.slug || data2.name || existing.slug) : existing.slug;
  const basePrice = data2.basePrice ?? existing.basePrice;
  let comparePrice = data2.comparePrice !== void 0 ? data2.comparePrice : existing.comparePrice;
  if (comparePrice && comparePrice <= basePrice) comparePrice = null;
  const categoryId = data2.categoryId !== void 0 || data2.categoryName !== void 0 ? await resolveCategoryId(data2.categoryId, data2.categoryName) : existing.categoryId;
  await prisma.$transaction(
    async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          ...data2.name !== void 0 ? { name: data2.name } : {},
          slug,
          ...data2.description !== void 0 ? { description: data2.description } : {},
          ...data2.details !== void 0 ? { details: data2.details || null } : {},
          ...data2.fabricCare !== void 0 ? { fabricCare: data2.fabricCare || null } : {},
          ...data2.fitGuide !== void 0 ? { fitGuide: data2.fitGuide || null } : {},
          basePrice,
          comparePrice: comparePrice || null,
          categoryId,
          ...data2.isFeatured !== void 0 ? { isFeatured: data2.isFeatured } : {},
          ...data2.isActive !== void 0 ? { isActive: data2.isActive } : {},
          ...data2.colorGroup !== void 0 ? { colorGroup: data2.colorGroup || null } : {},
          ...req.body.gender !== void 0 && data2.gender ? { gender: data2.gender } : {}
        }
      });
      if (data2.images) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.createMany({ data: normaliseImages(data2.images, req.body.gender !== void 0 && data2.gender ? data2.gender : existing.gender).map((img) => ({ ...img, productId: id })) });
      }
      if (data2.variants) {
        const incoming = dedupeVariants(data2.variants);
        const keys = new Set(incoming.map((v) => variantKey(v.color, v.size)));
        const removed = existing.variants.filter((v) => !keys.has(variantKey(v.color, v.size)));
        if (removed.length) {
          await tx.productVariant.deleteMany({ where: { id: { in: removed.map((v) => v.id) } } });
        }
        const kept = existing.variants.filter((v) => keys.has(variantKey(v.color, v.size)));
        for (const v of kept) {
          await tx.productVariant.update({ where: { id: v.id }, data: { sku: `TMP-${v.id}` } });
        }
        for (const v of incoming) {
          const match = kept.find((ev) => variantKey(ev.color, ev.size) === variantKey(v.color, v.size));
          const data3 = {
            size: v.size,
            color: v.color,
            colorHex: v.colorHex,
            sku: buildSku(slug, v.size, v.color),
            stockQuantity: v.stockQuantity,
            priceDelta: v.priceDelta
          };
          if (match) await tx.productVariant.update({ where: { id: match.id }, data: data3 });
          else await tx.productVariant.create({ data: { ...data3, productId: id } });
        }
      } else if (slug !== existing.slug) {
        for (const v of existing.variants) {
          await tx.productVariant.update({ where: { id: v.id }, data: { sku: buildSku(slug, v.size, v.color) } });
        }
      }
    },
    { timeout: 2e4 }
  );
  if (data2.collectionIds) await setProductCollections(id, data2.collectionIds);
  res.json({ product: serializeProduct(await loadAdminProduct(id)) });
}
async function deleteProduct(req, res) {
  const { id } = req.params;
  const product = await prisma.product.findUnique({ where: { id }, include: { _count: { select: { orderItems: true } } } });
  if (!product) throw new AppError("Product not found", 404);
  if (product._count.orderItems > 0) {
    await prisma.product.update({ where: { id }, data: { isActive: false } });
    res.json({ success: true, archived: true, message: "Product has past orders, so it was hidden from the store instead of deleted." });
    return;
  }
  await prisma.product.delete({ where: { id } });
  res.json({ success: true, archived: false });
}
var categorySchema = import_zod10.z.object({
  name: import_zod10.z.string().trim().min(2).max(120),
  group: import_zod10.z.enum(["TOP", "BOTTOM", "ACCESSORIES"]).optional().nullable(),
  description: import_zod10.z.string().max(2e3).optional().nullable(),
  imageUrl: imageUrl.optional().nullable().or(import_zod10.z.literal("")),
  sortOrder: import_zod10.z.number().int().optional(),
  autoSort: import_zod10.z.boolean().optional()
});
async function createCategory(req, res) {
  const data2 = categorySchema.parse(req.body);
  const category = await prisma.category.create({
    data: {
      name: data2.name,
      slug: slugify(data2.name),
      description: data2.description || null,
      imageUrl: data2.imageUrl || null,
      sortOrder: data2.sortOrder ?? 0,
      group: data2.group || "TOP",
      autoSort: data2.autoSort ?? true
    }
  });
  res.status(201).json({ category });
}
async function updateCategory(req, res) {
  const data2 = patchSchema(categorySchema).parse(req.body);
  const category = await prisma.category.update({
    where: { id: req.params.id },
    data: {
      ...data2.name !== void 0 ? { name: data2.name } : {},
      ...data2.description !== void 0 ? { description: data2.description || null } : {},
      ...data2.imageUrl !== void 0 ? { imageUrl: data2.imageUrl || null } : {},
      ...data2.sortOrder !== void 0 ? { sortOrder: data2.sortOrder } : {},
      ...data2.group !== void 0 ? { group: data2.group || "TOP" } : {},
      ...data2.autoSort !== void 0 ? { autoSort: data2.autoSort } : {}
    }
  });
  res.json({ category });
}
async function deleteCategory(req, res) {
  await prisma.category.delete({ where: { id: req.params.id } });
  res.json({ success: true });
}
var settingsSchema = patchSchema(import_zod10.z.object({
  announcementText: import_zod10.z.string().max(1e3),
  heroHeadline: import_zod10.z.string().max(190),
  heroSubtitle: import_zod10.z.string().max(1e3),
  supportEmail: import_zod10.z.string().trim().email().or(import_zod10.z.literal("")),
  supportPhone: import_zod10.z.string().trim().max(30),
  instagramHandle: import_zod10.z.string().trim().max(100).transform((v) => v.replace(/^@/, "")),
  freeShippingThreshold: import_zod10.z.coerce.number().int().min(0).max(1e6),
  shippingFee: import_zod10.z.coerce.number().int().min(0).max(1e5),
  announcementEnabled: import_zod10.z.boolean(),
  googleSiteVerification: import_zod10.z.string().trim().max(300),
  introTagline: import_zod10.z.string().trim().max(80),
  introSubline: import_zod10.z.string().trim().max(80),
  menCoverImage: import_zod10.z.string().trim().max(2e3).refine((v) => !v || /^https?:\/\//.test(v) || v.startsWith("/"), "Cover image must be uploaded or a full URL"),
  womenCoverImage: import_zod10.z.string().trim().max(2e3).refine((v) => !v || /^https?:\/\//.test(v) || v.startsWith("/"), "Cover image must be uploaded or a full URL"),
  heroDesktopImage: import_zod10.z.string().trim().max(2e3).refine((v) => !v || /^https?:\/\//.test(v) || v.startsWith("/"), "Hero image must be a full URL"),
  heroMobileImage: import_zod10.z.string().trim().max(2e3).refine((v) => !v || /^https?:\/\//.test(v) || v.startsWith("/"), "Hero image must be a full URL"),
  heroDesktopVideo: import_zod10.z.string().trim().max(2e3).refine((v) => !v || /^\/media\/[0-9a-f-]{36}\.(mp4|webm|mov)$/i.test(v) || /^https:\/\//.test(v), "Hero video must be an uploaded video"),
  heroMobileVideo: import_zod10.z.string().trim().max(2e3).refine((v) => !v || /^\/media\/[0-9a-f-]{36}\.(mp4|webm|mov)$/i.test(v) || /^https:\/\//.test(v), "Hero video must be an uploaded video"),
  heroLink: import_zod10.z.string().trim().max(500),
  legalName: import_zod10.z.string().trim().max(190),
  businessAddress: import_zod10.z.string().trim().max(1e3),
  grievanceOfficer: import_zod10.z.string().trim().max(190),
  gstin: import_zod10.z.string().trim().toUpperCase().max(15).refine((v) => !v || /^[0-9A-Z]{15}$/.test(v), "GSTIN must be 15 letters/numbers"),
  jurisdictionCity: import_zod10.z.string().trim().max(100),
  codEnabled: import_zod10.z.boolean(),
  codFee: import_zod10.z.coerce.number().int().min(0).max(1e3),
  codMaxOrder: import_zod10.z.coerce.number().int().min(0).max(1e6),
  heroCtaText: import_zod10.z.string().trim().max(60),
  latestDropTitle: import_zod10.z.string().trim().max(100),
  seoTitle: import_zod10.z.string().max(300),
  seoText: import_zod10.z.string().max(2e4),
  shippingInfo: import_zod10.z.string().max(5e3),
  careInfo: import_zod10.z.string().max(5e3)
}));
async function getAdminStoreSettings(_req, res) {
  res.json({ settings: await getSettings() });
}
async function updateAdminStoreSettings(req, res) {
  const data2 = settingsSchema.parse(req.body);
  const settings = await saveSettings(data2);
  res.json({ success: true, settings });
}
function toDiscountDto(c) {
  return {
    id: c.id,
    code: c.code,
    type: c.discountType,
    // percentage → percent; fixed → rupees
    value: c.discountType === import_client10.DiscountType.FIXED ? c.discountValue / 100 : c.discountValue,
    minOrderPaise: c.minOrderPaise,
    maxDiscountPaise: c.maxDiscountPaise ?? null,
    isActive: c.isActive,
    expiresAt: c.validUntil ? c.validUntil.toISOString().slice(0, 10) : "",
    maxUses: c.maxUses,
    usedCount: c.usedCount
  };
}
var discountSchema = import_zod10.z.object({
  code: import_zod10.z.string().trim().min(3).max(30).transform((v) => v.toUpperCase()).refine((v) => /^[A-Z0-9_-]+$/.test(v), "Use only letters, numbers, - and _"),
  type: import_zod10.z.enum(["PERCENTAGE", "FIXED"]),
  value: import_zod10.z.coerce.number().positive(),
  minOrderINR: import_zod10.z.coerce.number().min(0).default(0),
  maxDiscountINR: import_zod10.z.coerce.number().min(0).max(1e6).optional().nullable(),
  expiresAt: import_zod10.z.string().optional().or(import_zod10.z.literal("")),
  isActive: import_zod10.z.boolean().default(true),
  maxUses: import_zod10.z.coerce.number().int().positive().optional().nullable()
});
async function getAdminDiscounts(_req, res) {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  res.json({ discounts: coupons.map(toDiscountDto) });
}
async function createAdminDiscount(req, res) {
  const data2 = discountSchema.parse(req.body);
  if (data2.type === "PERCENTAGE" && data2.value > 90) throw new AppError("Percentage discount cannot be more than 90%", 400);
  let validUntil = null;
  if (data2.expiresAt) {
    validUntil = /* @__PURE__ */ new Date(`${data2.expiresAt}T23:59:59+05:30`);
    if (isNaN(validUntil.getTime())) throw new AppError("Invalid expiry date", 400);
  }
  const coupon = await prisma.coupon.create({
    data: {
      code: data2.code,
      discountType: data2.type === "FIXED" ? import_client10.DiscountType.FIXED : import_client10.DiscountType.PERCENTAGE,
      discountValue: data2.type === "FIXED" ? Math.round(data2.value * 100) : Math.round(data2.value),
      minOrderPaise: Math.round(data2.minOrderINR * 100),
      maxDiscountPaise: data2.type === "PERCENTAGE" && data2.maxDiscountINR && data2.maxDiscountINR > 0 ? Math.round(data2.maxDiscountINR * 100) : null,
      isActive: data2.isActive,
      validUntil,
      maxUses: data2.maxUses ?? null
    }
  });
  res.status(201).json({ success: true, discount: toDiscountDto(coupon) });
}
var discountUpdateSchema = import_zod10.z.object({
  value: import_zod10.z.coerce.number().positive().optional(),
  minOrderINR: import_zod10.z.coerce.number().min(0).optional(),
  maxDiscountINR: import_zod10.z.coerce.number().min(0).max(1e6).optional().nullable(),
  expiresAt: import_zod10.z.string().optional().or(import_zod10.z.literal("")),
  isActive: import_zod10.z.boolean().optional(),
  // null / empty = unlimited
  maxUses: import_zod10.z.coerce.number().int().positive().optional().nullable()
});
async function updateAdminDiscount(req, res) {
  const coupon = await prisma.coupon.findFirst({ where: { OR: [{ id: req.params.id }, { code: req.params.id }] } });
  if (!coupon) throw new AppError("Discount code not found", 404);
  const raw = req.body || {};
  if (raw.maxUses === "") raw.maxUses = null;
  const data2 = discountUpdateSchema.parse(raw);
  const patch = {};
  if (data2.value !== void 0) {
    if (coupon.discountType === import_client10.DiscountType.PERCENTAGE && data2.value > 90) throw new AppError("Percentage discount cannot be more than 90%", 400);
    patch.discountValue = coupon.discountType === import_client10.DiscountType.FIXED ? Math.round(data2.value * 100) : Math.round(data2.value);
  }
  if (data2.minOrderINR !== void 0) patch.minOrderPaise = Math.round(data2.minOrderINR * 100);
  if (data2.maxDiscountINR !== void 0 && coupon.discountType === import_client10.DiscountType.PERCENTAGE) {
    patch.maxDiscountPaise = data2.maxDiscountINR && data2.maxDiscountINR > 0 ? Math.round(data2.maxDiscountINR * 100) : null;
  }
  if (data2.expiresAt !== void 0) {
    if (data2.expiresAt) {
      const d = /* @__PURE__ */ new Date(`${data2.expiresAt}T23:59:59+05:30`);
      if (isNaN(d.getTime())) throw new AppError("Invalid expiry date", 400);
      patch.validUntil = d;
    } else {
      patch.validUntil = null;
    }
  }
  if (data2.isActive !== void 0) patch.isActive = data2.isActive;
  if (data2.maxUses !== void 0) patch.maxUses = data2.maxUses;
  const updated = await prisma.coupon.update({ where: { id: coupon.id }, data: patch });
  res.json({ success: true, discount: toDiscountDto(updated) });
}
async function toggleAdminDiscount(req, res) {
  const coupon = await prisma.coupon.findFirst({ where: { OR: [{ id: req.params.id }, { code: req.params.id }] } });
  if (!coupon) throw new AppError("Discount code not found", 404);
  const updated = await prisma.coupon.update({ where: { id: coupon.id }, data: { isActive: !coupon.isActive } });
  res.json({ success: true, discount: toDiscountDto(updated) });
}
async function deleteAdminDiscount(req, res) {
  await prisma.coupon.deleteMany({ where: { OR: [{ id: req.params.id }, { code: req.params.id }] } });
  res.json({ success: true });
}
async function exportSubscribers(req, res) {
  const subs = await prisma.subscriber.findMany({ orderBy: { createdAt: "desc" } });
  if (req.query.format === "json") {
    res.json({ total: subs.length, subscribers: subs });
    return;
  }
  const csv = ["email,subscribed_at", ...subs.map((s) => `${s.email},${s.createdAt.toISOString()}`)].join("\n");
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="levix-subscribers.csv"');
  res.send(csv);
}
var collectionSchema = import_zod10.z.object({
  name: import_zod10.z.string().trim().min(2).max(120),
  slug: import_zod10.z.string().trim().max(120).optional(),
  description: import_zod10.z.string().max(5e3).optional().nullable(),
  bannerImageUrl: imageUrl.optional().nullable().or(import_zod10.z.literal("")),
  mobileBannerUrl: imageUrl.optional().nullable().or(import_zod10.z.literal("")),
  isActive: import_zod10.z.boolean().default(true),
  sortOrder: import_zod10.z.coerce.number().int().default(0),
  homeLayout: import_zod10.z.enum(["NONE", "CAROUSEL", "GRID"]).default("CAROUSEL"),
  showInGallery: import_zod10.z.boolean().default(false),
  showInMenu: import_zod10.z.boolean().default(true),
  productIds: import_zod10.z.array(import_zod10.z.string().max(64)).max(500).optional()
});
async function getAdminCollections(_req, res) {
  const collections = await prisma.collection.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: { products: { orderBy: { sortOrder: "asc" }, select: { productId: true } } }
  });
  res.set("Cache-Control", "no-store");
  res.json({
    collections: collections.map(({ products, ...c }) => ({ ...c, productIds: products.map((p) => p.productId) }))
  });
}
async function setCollectionProducts(collectionId, productIds) {
  const unique = [...new Set(productIds)];
  const valid = new Set((await prisma.product.findMany({ where: { id: { in: unique } }, select: { id: true } })).map((p) => p.id));
  const ordered = unique.filter((id) => valid.has(id));
  await prisma.$transaction([
    prisma.collectionProduct.deleteMany({ where: { collectionId } }),
    prisma.collectionProduct.createMany({ data: ordered.map((productId, idx) => ({ collectionId, productId, sortOrder: idx })) })
  ]);
}
async function createCollection(req, res) {
  const data2 = collectionSchema.parse(req.body);
  const slug = slugify(data2.slug || data2.name);
  const clash = await prisma.category.findUnique({ where: { slug } });
  if (clash) throw new AppError(`"${slug}" is already used by a category. Choose a different name or handle.`, 409);
  const collection = await prisma.collection.create({
    data: {
      name: data2.name,
      slug,
      description: data2.description || null,
      bannerImageUrl: data2.bannerImageUrl || null,
      mobileBannerUrl: data2.mobileBannerUrl || null,
      isActive: data2.isActive,
      sortOrder: data2.sortOrder,
      homeLayout: data2.homeLayout,
      showInGallery: data2.showInGallery,
      showInMenu: data2.showInMenu
    }
  });
  if (data2.productIds) await setCollectionProducts(collection.id, data2.productIds);
  res.status(201).json({ collection });
}
async function updateCollection(req, res) {
  const data2 = patchSchema(collectionSchema).parse(req.body);
  const existing = await prisma.collection.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError("Collection not found", 404);
  const slug = data2.slug !== void 0 ? slugify(data2.slug || data2.name || existing.name) : existing.slug;
  if (slug !== existing.slug && await prisma.category.findUnique({ where: { slug } })) {
    throw new AppError(`"${slug}" is already used by a category.`, 409);
  }
  const collection = await prisma.collection.update({
    where: { id: existing.id },
    data: {
      ...data2.name !== void 0 ? { name: data2.name } : {},
      slug,
      ...data2.description !== void 0 ? { description: data2.description || null } : {},
      ...data2.bannerImageUrl !== void 0 ? { bannerImageUrl: data2.bannerImageUrl || null } : {},
      ...data2.mobileBannerUrl !== void 0 ? { mobileBannerUrl: data2.mobileBannerUrl || null } : {},
      ...data2.isActive !== void 0 ? { isActive: data2.isActive } : {},
      ...data2.sortOrder !== void 0 ? { sortOrder: data2.sortOrder } : {},
      ...data2.homeLayout !== void 0 ? { homeLayout: data2.homeLayout } : {},
      ...data2.showInGallery !== void 0 ? { showInGallery: data2.showInGallery } : {},
      ...data2.showInMenu !== void 0 ? { showInMenu: data2.showInMenu } : {}
    }
  });
  if (data2.productIds) await setCollectionProducts(collection.id, data2.productIds);
  res.json({ collection });
}
async function deleteCollection(req, res) {
  await prisma.collection.delete({ where: { id: req.params.id } });
  res.json({ success: true });
}
var pushSchema = import_zod10.z.object({
  title: import_zod10.z.string().trim().min(2, "Add a title").max(80),
  body: import_zod10.z.string().trim().min(2, "Add a message").max(240),
  url: import_zod10.z.string().trim().max(500).refine((v) => !v || v.startsWith("/") || /^https:\/\//.test(v), "Link must start with / or https://").default("/"),
  imageUrl: import_zod10.z.string().trim().max(2e3).optional().nullable()
});
async function getPushOverview(_req, res) {
  const [total, android, ios, desktop, signedIn, campaigns] = await Promise.all([
    prisma.pushSubscription.count(),
    prisma.pushSubscription.count({ where: { platform: "android" } }),
    prisma.pushSubscription.count({ where: { platform: "ios" } }),
    prisma.pushSubscription.count({ where: { platform: "desktop" } }),
    prisma.pushSubscription.count({ where: { userId: { not: null } } }),
    prisma.pushCampaign.findMany({ orderBy: { createdAt: "desc" }, take: 30 })
  ]);
  const devices = await prisma.pushSubscription.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    select: { id: true, endpoint: true, platform: true, failCount: true, lastStatus: true, lastSentAt: true, createdAt: true, user: { select: { email: true, name: true } } }
  });
  res.set("Cache-Control", "no-store");
  res.json({
    subscribers: { total, android, ios, desktop, signedIn },
    campaigns,
    devices: devices.map(({ endpoint, user, ...d }) => {
      let service = "other";
      try {
        const host = new URL(endpoint).host;
        service = host.includes("apple") ? "Apple" : host.includes("google") ? "Google (Chrome)" : host.includes("mozilla") ? "Mozilla (Firefox)" : host.includes("windows") || host.includes("microsoft") ? "Microsoft (Edge)" : host;
      } catch {
      }
      return { ...d, service, user: user ? user.name || user.email : null };
    })
  });
}
async function sendPushCampaign(req, res) {
  const data2 = pushSchema.parse(req.body);
  const result = await pushToAll({ title: data2.title, body: data2.body, url: data2.url || "/", image: data2.imageUrl || null, tag: "levix-drop" });
  const campaign = await prisma.pushCampaign.create({
    data: {
      title: data2.title,
      body: data2.body,
      url: data2.url || "/",
      imageUrl: data2.imageUrl || null,
      targetCount: result.target,
      sentCount: result.sent,
      failedCount: result.failed
    }
  });
  res.json({ success: true, campaign, removed: result.removed });
}
async function sendPushTest(req, res) {
  const data2 = pushSchema.parse(req.body);
  const result = await pushToUser(req.user.id, { title: data2.title, body: data2.body, url: data2.url || "/", image: data2.imageUrl || null, tag: "levix-test" });
  if (!result.target) {
    throw new AppError("This device is not subscribed yet. Turn on notifications on your phone (signed in as admin), then try again.", 400);
  }
  res.json({ success: true, ...result });
}
async function refundAdminOrder(req, res) {
  const before = await prisma.order.findUnique({ where: { id: req.params.id }, include: { items: true } });
  if (!before) throw new AppError("Order not found", 404);
  if (before.paymentMethod !== "COD" && before.paymentStatus === import_client10.PaymentStatus.PAID && before.status !== import_client10.OrderStatus.CANCELLED) {
    await prisma.$transaction(async (tx) => {
      if (before.stockDeducted) {
        for (const item of before.items) {
          if (item.variantId) await tx.productVariant.updateMany({ where: { id: item.variantId }, data: { stockQuantity: { increment: item.quantity } } });
        }
      }
      await tx.order.update({ where: { id: before.id }, data: { status: import_client10.OrderStatus.CANCELLED, stockDeducted: false } });
    });
  }
  const result = await refundOrder(req.params.id);
  const full = await prisma.order.findUnique({ where: { id: req.params.id }, include: { items: true, payment: { select: { razorpayPaymentId: true, status: true } } } });
  const { accessKey, ...o } = full;
  res.json({ success: true, alreadyRefunded: result.alreadyRefunded, order: { ...o, shippingAddress: formatAddress(o.shippingAddressSnapshot) } });
}
async function getInstagramCustomers(req, res) {
  const take = Math.min(500, Math.max(1, parseInt(String(req.query.limit || "200"), 10) || 200));
  const rows = await prisma.order.groupBy({
    by: ["instagram"],
    where: { instagram: { not: null }, ...COUNTED_ORDER },
    _count: { _all: true },
    _sum: { totalPaise: true },
    _max: { createdAt: true },
    orderBy: [{ _count: { instagram: "desc" } }],
    take
  });
  const handles = rows.map((r) => r.instagram).filter(Boolean);
  const latest = handles.length ? await prisma.order.findMany({
    where: { instagram: { in: handles } },
    orderBy: { createdAt: "desc" },
    select: { instagram: true, customerName: true, customerEmail: true, customerPhone: true }
  }) : [];
  const who = /* @__PURE__ */ new Map();
  latest.forEach((o) => o.instagram && !who.has(o.instagram) && who.set(o.instagram, o));
  const totalWithIg = await prisma.order.count({ where: { instagram: { not: null }, ...COUNTED_ORDER } });
  const totalAll = await prisma.order.count({ where: COUNTED_ORDER });
  res.set("Cache-Control", "no-store");
  res.json({
    customers: rows.map((r) => ({
      instagram: r.instagram,
      orders: r._count._all,
      spentPaise: r._sum.totalPaise || 0,
      lastOrderAt: r._max.createdAt,
      name: who.get(r.instagram)?.customerName || null,
      email: who.get(r.instagram)?.customerEmail || null,
      phone: who.get(r.instagram)?.customerPhone || null
    })).sort((a, b) => b.orders - a.orders || b.spentPaise - a.spentPaise),
    summary: { handles: rows.length, ordersWithInstagram: totalWithIg, allOrders: totalAll }
  });
}

// src/controllers/homeController.ts
init_bestsellers();
init_db();
init_store();
var cache3 = null;
function invalidateHomeCache() {
  cache3 = null;
}
async function getHome(_req, res) {
  if (cache3 && cache3.expires > Date.now()) {
    res.set("Cache-Control", "no-cache");
    res.json(cache3.body);
    return;
  }
  const [settings, latest, collections, categories, colors, genderRows] = await Promise.all([
    getSettings(),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: [{ position: "asc" }, { isFeatured: "desc" }, { createdAt: "desc" }],
      take: 12,
      include: productListInclude
    }),
    prisma.collection.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: {
        products: {
          orderBy: [{ product: { position: "asc" } }, { sortOrder: "asc" }],
          take: 16,
          where: { product: { isActive: true } },
          include: { product: { include: productListInclude } }
        }
      }
    }),
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { products: { where: { isActive: true } } } } }
    }),
    prisma.product.findMany({
      where: { isActive: true, colorGroup: { not: null } },
      distinct: ["colorGroup"],
      select: { colorGroup: true }
    }),
    prisma.product.findMany({
      where: { isActive: true },
      select: {
        gender: true,
        categoryId: true,
        collections: { select: { collectionId: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 8, select: { url: true, gender: true } }
      },
      orderBy: [{ position: "asc" }, { isFeatured: "desc" }, { createdAt: "desc" }],
      take: 2e3
    })
  ]);
  const departments = ["men", "women"].map((key) => {
    const want = key === "men" ? "MEN" : "WOMEN";
    const rows = genderRows.filter((r) => r.gender === want || r.gender === "UNISEX");
    const catCount = /* @__PURE__ */ new Map();
    const colIds = /* @__PURE__ */ new Set();
    rows.forEach((r) => {
      if (r.categoryId) catCount.set(r.categoryId, (catCount.get(r.categoryId) || 0) + 1);
      r.collections.forEach((c) => colIds.add(c.collectionId));
    });
    return {
      key,
      name: key === "men" ? "Men" : "Women",
      count: rows.length,
      coverImage: (key === "men" ? settings.menCoverImage : settings.womenCoverImage) || rows.find((r) => r.gender === want && r.images[0])?.images[0]?.url || // A tee sold to both: use a photo tagged for this department.
      rows.flatMap((r) => r.images).find((im) => im.gender === want || im.gender === "BOTH")?.url || rows.find((r) => r.images[0])?.images[0]?.url || null,
      categories: categories.filter((c) => catCount.has(c.id)).map((c) => ({ id: c.id, name: c.name, slug: c.slug, group: c.group || "TOP", count: catCount.get(c.id) || 0 })),
      collections: collections.filter((c) => c.showInMenu && colIds.has(c.id)).map((c) => ({ id: c.id, name: c.name, slug: c.slug }))
    };
  });
  const toSection = (c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    bannerImageUrl: c.bannerImageUrl,
    mobileBannerUrl: c.mobileBannerUrl,
    layout: c.homeLayout,
    products: c.products.map((cp) => serializeProduct(cp.product))
  });
  const catProducts = await prisma.product.findMany({
    where: { isActive: true, categoryId: { in: categories.map((c) => c.id) } },
    orderBy: [{ position: "asc" }, { createdAt: "desc" }],
    take: 600,
    include: productListInclude
  });
  const categorySections = categories.map((c) => {
    const list = catProducts.filter((p) => p.categoryId === c.id);
    const ordered = c.autoSort ? sortBestSellers(list) : list;
    return {
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      bannerImageUrl: c.imageUrl,
      mobileBannerUrl: null,
      layout: "CAROUSEL",
      products: ordered.slice(0, 16).map(serializeProduct)
    };
  }).filter((s) => s.products.length > 0);
  const body = {
    settings,
    categorySections,
    latestDrop: latest.map(serializeProduct),
    sections: collections.filter((c) => (c.homeLayout === "CAROUSEL" || c.homeLayout === "GRID") && c.products.length > 0).map(toSection),
    gallery: collections.filter((c) => c.showInGallery && c.bannerImageUrl).map((c) => ({ id: c.id, name: c.name, slug: c.slug, bannerImageUrl: c.bannerImageUrl, mobileBannerUrl: c.mobileBannerUrl })),
    menu: {
      collections: collections.filter((c) => c.showInMenu && c.products.length > 0).map((c) => ({ id: c.id, name: c.name, slug: c.slug, bannerImageUrl: c.bannerImageUrl })),
      categories: categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        group: c.group || "TOP",
        imageUrl: c.imageUrl,
        count: c._count.products
      })),
      colors: colors.map((c) => c.colorGroup).filter(Boolean),
      departments
    }
  };
  cache3 = { body, expires: Date.now() + 20 * 1e3 };
  res.set("Cache-Control", "no-cache");
  res.json(body);
}

// src/routes/adminRoutes.ts
init_store();
init_bestsellers();
var router7 = (0, import_express7.Router)();
router7.use(verifyFirebaseToken);
router7.use(requireAdmin);
router7.use((req, res, next) => {
  if (req.method !== "GET") {
    res.on("finish", () => {
      if (res.statusCode >= 400) return;
      invalidateHomeCache();
      invalidateSettingsCache();
      clearSeoCache();
      const scope = req.path.split("/")[1] || "all";
      broadcastChange(scope);
      if (scope === "orders") scheduleSalesRecompute();
    });
  }
  next();
});
router7.get("/metrics", asyncHandler(getDashboardMetrics));
router7.get("/returns", asyncHandler(listReturns));
router7.patch("/returns/:id", asyncHandler(updateReturn));
router7.get("/push", asyncHandler(getPushOverview));
router7.post("/push/send", asyncHandler(sendPushCampaign));
router7.post("/push/test", asyncHandler(sendPushTest));
router7.post("/media", import_express7.default.raw({ type: ["image/*", "application/octet-stream"], limit: "64mb" }), asyncHandler(uploadMedia));
router7.post("/media/video", import_express7.default.raw({ type: ["video/*", "application/octet-stream"], limit: "5mb" }), asyncHandler(uploadVideoChunk));
router7.get("/orders", asyncHandler(getAllOrders));
router7.get("/instagram-customers", asyncHandler(getInstagramCustomers));
router7.patch("/orders/:id", asyncHandler(updateOrder));
router7.patch("/orders/:id/status", asyncHandler(updateOrder));
router7.post("/orders/:id/refund", asyncHandler(refundAdminOrder));
router7.delete("/orders/:id", asyncHandler(deleteOrder));
router7.get("/products", asyncHandler(getAdminProducts));
router7.post("/products", asyncHandler(createProduct));
router7.put("/products/reorder", asyncHandler(reorderProducts));
router7.put("/products/:id/pin", asyncHandler(pinProduct));
router7.post("/products/recount-sales", asyncHandler(recountSales));
router7.put("/products/:id", asyncHandler(updateProduct));
router7.delete("/products/:id", asyncHandler(deleteProduct));
router7.post("/categories", asyncHandler(createCategory));
router7.put("/categories/reorder", asyncHandler(reorderCategories));
router7.put("/categories/:id", asyncHandler(updateCategory));
router7.delete("/categories/:id", asyncHandler(deleteCategory));
router7.get("/settings", asyncHandler(getAdminStoreSettings));
router7.post("/settings", asyncHandler(updateAdminStoreSettings));
router7.put("/settings", asyncHandler(updateAdminStoreSettings));
router7.get("/discounts", asyncHandler(getAdminDiscounts));
router7.post("/discounts", asyncHandler(createAdminDiscount));
router7.patch("/discounts/:id", asyncHandler(updateAdminDiscount));
router7.patch("/discounts/:id/toggle", asyncHandler(toggleAdminDiscount));
router7.delete("/discounts/:id", asyncHandler(deleteAdminDiscount));
router7.get("/subscribers", asyncHandler(exportSubscribers));
router7.get("/collections", asyncHandler(getAdminCollections));
router7.post("/collections", asyncHandler(createCollection));
router7.put("/collections/:id", asyncHandler(updateCollection));
router7.delete("/collections/:id", asyncHandler(deleteCollection));
var adminRoutes_default = router7;

// src/routes/storeRoutes.ts
var import_express8 = require("express");
init_errorHandler();
init_store();
var import_zod11 = require("zod");
init_db();
var router8 = (0, import_express8.Router)();
router8.get(
  "/settings",
  asyncHandler(async (_req, res) => {
    res.set("Cache-Control", "no-cache");
    res.json({ settings: await getSettings() });
  })
);
router8.get("/categories", asyncHandler(getCategories));
router8.get("/home", asyncHandler(getHome));
router8.post(
  "/subscribe",
  authRateLimiter,
  asyncHandler(async (req, res) => {
    const { email } = import_zod11.z.object({ email: import_zod11.z.string().trim().toLowerCase().email("Enter a valid email address").max(190) }).parse(req.body);
    await prisma.subscriber.upsert({ where: { email }, update: {}, create: { email } });
    res.json({ success: true });
  })
);
var storeRoutes_default = router8;

// src/app.ts
init_errorHandler();

// src/routes/wishlistRoutes.ts
var import_express9 = require("express");
init_errorHandler();

// src/controllers/wishlistController.ts
var import_zod12 = require("zod");
init_db();
init_errorHandler();
async function getOrCreateWishlist(userId) {
  return prisma.wishlist.upsert({ where: { userId }, update: {}, create: { userId } });
}
async function send2(res, userId) {
  const wl = await prisma.wishlist.findUnique({
    where: { userId },
    include: {
      items: {
        orderBy: { createdAt: "desc" },
        include: { product: { include: productListInclude } }
      }
    }
  });
  const products = (wl?.items || []).map((i) => i.product).filter((p) => p.isActive).map(serializeProduct);
  res.set("Cache-Control", "no-store");
  res.json({ productIds: products.map((p) => p.id), products });
}
async function getWishlist(req, res) {
  if (!req.user) throw new AppError("Please sign in", 401);
  await send2(res, req.user.id);
}
async function toggleWishlist(req, res) {
  if (!req.user) throw new AppError("Please sign in", 401);
  const productId = req.params.productId;
  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } });
  if (!product) throw new AppError("Product not found", 404);
  const wl = await getOrCreateWishlist(req.user.id);
  const existing = await prisma.wishlistItem.findUnique({ where: { wishlistId_productId: { wishlistId: wl.id, productId } } });
  if (existing) await prisma.wishlistItem.delete({ where: { id: existing.id } });
  else await prisma.wishlistItem.create({ data: { wishlistId: wl.id, productId } });
  await send2(res, req.user.id);
}
async function mergeWishlist(req, res) {
  if (!req.user) throw new AppError("Please sign in", 401);
  const { productIds } = import_zod12.z.object({ productIds: import_zod12.z.array(import_zod12.z.string().max(64)).max(200) }).parse(req.body);
  const wl = await getOrCreateWishlist(req.user.id);
  if (productIds.length) {
    const valid = await prisma.product.findMany({ where: { id: { in: productIds } }, select: { id: true } });
    for (const p of valid) {
      await prisma.wishlistItem.upsert({
        where: { wishlistId_productId: { wishlistId: wl.id, productId: p.id } },
        update: {},
        create: { wishlistId: wl.id, productId: p.id }
      }).catch(() => void 0);
    }
  }
  await send2(res, req.user.id);
}
async function getProductsByIds(req, res) {
  const ids = String(req.query.ids || "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 100);
  if (!ids.length) {
    res.json({ products: [] });
    return;
  }
  const products = await prisma.product.findMany({ where: { id: { in: ids }, isActive: true }, include: productListInclude });
  const byId = new Map(products.map((p) => [p.id, p]));
  res.json({ products: ids.map((id) => byId.get(id)).filter(Boolean).map(serializeProduct) });
}

// src/routes/wishlistRoutes.ts
var router9 = (0, import_express9.Router)();
router9.get("/products", asyncHandler(getProductsByIds));
router9.get("/", verifyFirebaseToken, asyncHandler(getWishlist));
router9.post("/merge", verifyFirebaseToken, asyncHandler(mergeWishlist));
router9.post("/:productId", verifyFirebaseToken, asyncHandler(toggleWishlist));
var wishlistRoutes_default = router9;

// src/routes/pushRoutes.ts
var import_express10 = require("express");
var import_zod13 = require("zod");
init_errorHandler();
init_db();
init_push();
var router10 = (0, import_express10.Router)();
router10.get(
  "/key",
  asyncHandler(async (_req, res) => {
    const { publicKey } = await getVapidKeys();
    res.set("Cache-Control", "no-cache");
    res.json({ publicKey });
  })
);
var subSchema = import_zod13.z.object({
  subscription: import_zod13.z.object({
    endpoint: import_zod13.z.string().url().max(700).refine((u) => u.startsWith("https://"), "Invalid push endpoint"),
    keys: import_zod13.z.object({ p256dh: import_zod13.z.string().min(40).max(255), auth: import_zod13.z.string().min(8).max(64) })
  }),
  platform: import_zod13.z.enum(["android", "ios", "desktop"]).optional()
});
router10.post(
  "/subscribe",
  authRateLimiter,
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { subscription, platform } = subSchema.parse(req.body);
    const data2 = {
      p256dh: subscription.keys.p256dh,
      auth: subscription.keys.auth,
      platform: platform || null,
      failCount: 0,
      // Link to the signed-in customer (for order updates); keep an existing link if signed out now.
      ...req.user ? { userId: req.user.id } : {}
    };
    await prisma.pushSubscription.upsert({
      where: { endpoint: subscription.endpoint },
      update: data2,
      create: { endpoint: subscription.endpoint, ...data2 }
    });
    res.json({ success: true });
  })
);
router10.post(
  "/unsubscribe",
  authRateLimiter,
  asyncHandler(async (req, res) => {
    const { endpoint } = import_zod13.z.object({ endpoint: import_zod13.z.string().url().max(700) }).parse(req.body);
    await prisma.pushSubscription.deleteMany({ where: { endpoint } });
    res.json({ success: true });
  })
);
var pushRoutes_default = router10;

// src/routes/returnRoutes.ts
var import_express11 = __toESM(require("express"), 1);
var import_express_rate_limit2 = __toESM(require("express-rate-limit"), 1);
init_errorHandler();
var returnsLimiter = (0, import_express_rate_limit2.default)({
  windowMs: 10 * 60 * 1e3,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please wait a few minutes and try again." }
});
var router11 = (0, import_express11.Router)();
router11.use(returnsLimiter);
router11.post("/:orderNumber/photo", optionalAuth, import_express11.default.raw({ type: ["image/*", "application/octet-stream"], limit: "12mb" }), asyncHandler(uploadReturnPhoto));
router11.post("/:orderNumber/video", optionalAuth, import_express11.default.raw({ type: ["video/*", "application/octet-stream"], limit: "5mb" }), asyncHandler(uploadReturnVideo));
router11.post("/:orderNumber", optionalAuth, asyncHandler(createReturn));
var returnRoutes_default = router11;

// src/controllers/geoController.ts
var import_express_rate_limit3 = __toESM(require("express-rate-limit"), 1);
init_errorHandler();
var geoRateLimiter = (0, import_express_rate_limit3.default)({
  windowMs: 10 * 60 * 1e3,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many location lookups. Please type the address instead." }
});
var inIndia = (lat, lng) => lat >= 6 && lat <= 37.6 && lng >= 68 && lng <= 97.5;
var cache4 = /* @__PURE__ */ new Map();
var CACHE_MS2 = 24 * 60 * 60 * 1e3;
var clean = (parts) => {
  const seen = /* @__PURE__ */ new Set();
  return parts.map((p) => (p || "").trim()).filter((p) => {
    const k = p.toLowerCase();
    if (!p || seen.has(k)) return false;
    seen.add(k);
    return true;
  }).join(", ");
};
var pin = (v) => (v || "").replace(/\D/g, "").slice(0, 6);
function fromComponents(result, source) {
  if (!result) return null;
  const comps = result.address_components || [];
  const get = (...types) => comps.find((c) => types.some((t) => (c.types || []).includes(t)))?.long_name || "";
  const city = get("locality") || get("administrative_area_level_3") || get("administrative_area_level_2");
  return {
    line1: clean([get("premise"), get("street_number"), get("route"), get("sublocality_level_2", "neighborhood")]),
    line2: clean([get("sublocality_level_1", "sublocality")].filter((x) => x !== city)),
    city,
    state: get("administrative_area_level_1"),
    postalCode: pin(get("postal_code")),
    source
  };
}
async function viaOla(lat, lng, key) {
  const url = `https://api.olamaps.io/places/v1/reverse-geocode?latlng=${lat},${lng}&api_key=${encodeURIComponent(key)}`;
  const r = await fetch(url, { signal: AbortSignal.timeout(6e3) });
  if (!r.ok) throw new Error(`Ola Maps ${r.status}`);
  const j = await r.json();
  return fromComponents(j.results?.[0], "ola");
}
async function viaGoogle(lat, lng, key) {
  const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&language=en&region=in&key=${encodeURIComponent(key)}`;
  const r = await fetch(url, { signal: AbortSignal.timeout(6e3) });
  if (!r.ok) throw new Error(`Google ${r.status}`);
  const j = await r.json();
  return fromComponents(j.results?.[0], "google");
}
var nominatimQueue = Promise.resolve();
var lastNominatim = 0;
async function viaNominatim(lat, lng) {
  const run = async () => {
    const wait = lastNominatim + 1100 - Date.now();
    if (wait > 0) await new Promise((r2) => setTimeout(r2, wait));
    lastNominatim = Date.now();
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=en`;
    const r = await fetch(url, {
      headers: { "User-Agent": "LEVIX store checkout (https://thelevix.shop)", Referer: "https://thelevix.shop/" },
      signal: AbortSignal.timeout(7e3)
    });
    if (!r.ok) throw new Error(`Nominatim ${r.status}`);
    return r.json();
  };
  const job = nominatimQueue.then(run, run);
  nominatimQueue = job.catch(() => void 0);
  const j = await job;
  const a = j?.address;
  if (!a) return null;
  const city = a.city || a.town || a.municipality || a.village || a.city_district || a.county || a.state_district || "";
  const area = a.suburb || a.neighbourhood || a.quarter || a.residential || a.hamlet || "";
  return {
    line1: clean([a.building, a.house_number, a.road, a.neighbourhood !== area ? a.neighbourhood : ""]),
    line2: clean([area].filter((x) => x !== city)),
    city,
    state: a.state || a.territory || "",
    postalCode: pin(a.postcode),
    source: "osm"
  };
}
async function reverseGeocode(req, res) {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) throw new AppError("Location is missing.", 400);
  if (!inIndia(lat, lng)) throw new AppError("We deliver only within India. Please type your address.", 422);
  const key = `${lat.toFixed(4)},${lng.toFixed(4)}`;
  const hit = cache4.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS2) {
    res.json({ address: hit.value });
    return;
  }
  const ola = process.env.OLA_MAPS_API_KEY?.trim();
  const google = process.env.GOOGLE_MAPS_API_KEY?.trim();
  let address = null;
  const tries = [];
  if (ola) tries.push(() => viaOla(lat, lng, ola));
  if (google) tries.push(() => viaGoogle(lat, lng, google));
  tries.push(() => viaNominatim(lat, lng));
  for (const t of tries) {
    try {
      address = await t();
      if (address && (address.city || address.postalCode)) break;
    } catch (err) {
      console.warn("Reverse geocode failed:", err?.message || err);
    }
  }
  if (!address || !(address.city || address.postalCode)) {
    throw new AppError("Could not find an address for this spot. Please type it in.", 502);
  }
  if (cache4.size > 5e3) cache4.clear();
  cache4.set(key, { at: Date.now(), value: address });
  res.json({ address });
}

// src/app.ts
var app = (0, import_express12.default)();
app.set("trust proxy", 1);
app.disable("x-powered-by");
var FIREBASE_AUTH_HOST = `https://${env.FIREBASE_PROJECT_ID || "levix-8bb56"}.firebaseapp.com`;
var readBody = (req) => new Promise((resolve, reject) => {
  const chunks = [];
  req.on("data", (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
  req.on("end", () => resolve(Buffer.concat(chunks)));
  req.on("error", reject);
});
app.all(["/__/auth/*", "/__/firebase/*"], async (req, res) => {
  try {
    const headers = {};
    for (const [k, v] of Object.entries(req.headers)) {
      if (typeof v !== "string") continue;
      if (["host", "connection", "content-length", "accept-encoding"].includes(k)) continue;
      headers[k] = v;
    }
    const hasBody = !["GET", "HEAD"].includes(req.method);
    const body = hasBody ? await readBody(req) : void 0;
    const upstream = await fetch(FIREBASE_AUTH_HOST + req.originalUrl, {
      method: req.method,
      headers,
      body: body && body.length ? new Uint8Array(body) : void 0,
      redirect: "manual"
    });
    res.status(upstream.status);
    upstream.headers.forEach((value, key) => {
      if (["content-encoding", "content-length", "transfer-encoding", "connection"].includes(key)) return;
      res.setHeader(key, value);
    });
    res.setHeader("Cache-Control", "no-store");
    res.send(Buffer.from(await upstream.arrayBuffer()));
  } catch (err) {
    console.error("Auth proxy error:", err?.message);
    res.status(502).send("Sign-in service temporarily unavailable");
  }
});
app.use(
  (0, import_helmet.default)({
    // CSP is left off because Razorpay Checkout and Firebase Auth load from many Google/Razorpay domains.
    contentSecurityPolicy: false,
    // Needed for Google sign-in popups and Razorpay checkout windows.
    crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
    // Keep the same browsing setup as Firebase's sign-in helper pages.
    originAgentCluster: false,
    referrerPolicy: { policy: "strict-origin-when-cross-origin" }
  })
);
app.use((0, import_compression.default)({ filter: (req, res) => !req.path.startsWith("/api/live") && import_compression.default.filter(req, res) }));
var allowedOrigins = new Set(
  [env.FRONTEND_URL, "https://thelevix.shop", "https://www.thelevix.shop", "http://localhost:5173", "http://localhost:4173"].filter(
    Boolean
  )
);
app.use(
  "/api",
  (0, import_cors.default)({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin) || env.NODE_ENV !== "production") return callback(null, true);
      return callback(null, false);
    },
    credentials: false,
    allowedHeaders: ["Content-Type", "Authorization", "X-Anonymous-Token"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    maxAge: 86400
  })
);
app.use(
  import_express12.default.json({
    limit: "1mb",
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    }
  })
);
app.use(import_express12.default.urlencoded({ extended: false, limit: "1mb" }));
app.get("/api/health", async (_req, res) => {
  let database = "ok";
  let databaseProblem;
  try {
    await prisma.$queryRaw`SELECT 1`;
    try {
      await prisma.storeSetting.count();
    } catch {
      database = "unavailable";
      databaseProblem = "connected, but tables are missing (they are created automatically on start-up; restart the app)";
    }
  } catch (err) {
    database = "unavailable";
    const msg = String(err?.message || "");
    databaseProblem = !process.env.DATABASE_URL ? "DATABASE_URL is not set" : /P1000|Authentication failed|Access denied/i.test(msg) ? "wrong database username or password in DATABASE_URL" : /P1001|Can't reach|ECONNREFUSED|ETIMEDOUT/i.test(msg) ? "database server not reachable at the host in DATABASE_URL" : /P1003|does not exist/i.test(msg) ? "database name in DATABASE_URL does not exist" : "database error";
  }
  const paymentsMode = razorpayMode();
  const paymentsKeys = paymentsMode === "missing" ? "missing" : await razorpayKeyCheck();
  res.set("Cache-Control", "no-store");
  res.status(database === "ok" ? 200 : 503).json({
    status: database === "ok" ? "ok" : "degraded",
    database,
    ...databaseProblem ? { databaseProblem } : {},
    payments: paymentsKeys === "ok",
    paymentsMode,
    // test | live | invalid | missing
    paymentsKeys,
    // ok | keys-rejected | unreachable | missing
    webhook: Boolean(process.env.RAZORPAY_WEBHOOK_SECRET),
    signIn: Boolean(process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID),
    emails: authMailReady(),
    service: "levix",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    uptime: Math.round(process.uptime())
  });
});
app.get("/api/live", liveStream);
app.get("/api/live/version", liveVersion);
app.use("/api", apiRateLimiter);
app.use("/api/store", storeRoutes_default);
app.post("/api/auth-mail/verify", authRateLimiter, asyncHandler(sendVerification));
app.post("/api/auth-mail/reset", authRateLimiter, asyncHandler(sendPasswordReset));
app.use("/api/auth", authRoutes_default);
app.use("/api/products", productRoutes_default);
app.use("/api/collections", collectionRoutes_default);
app.use("/api/cart", cartRoutes_default);
app.use(["/api/orders", "/api/payments"], (req, res, next) => {
  if (req.method === "POST") res.on("finish", () => res.statusCode < 400 && broadcastChange("stock"));
  next();
});
app.use("/api/orders", orderRoutes_default);
app.use("/api/payments", paymentRoutes_default);
app.use("/api/wishlist", wishlistRoutes_default);
app.use("/api/push", pushRoutes_default);
app.use("/api/returns", returnRoutes_default);
app.get("/api/geo/reverse", geoRateLimiter, asyncHandler(reverseGeocode));
app.use("/api/admin", adminRoutes_default);
app.use("/api", notFoundApi);
app.get("/media/:file", asyncHandler(serveMedia));
app.get(
  "/sitemap.xml",
  asyncHandler(async (_req, res) => {
    const base = (process.env.FRONTEND_URL || "https://thelevix.shop").replace(/\/+$/, "");
    const [products, collections, categories] = await Promise.all([
      prisma.product.findMany({
        where: { isActive: true },
        orderBy: [{ position: "asc" }, { createdAt: "desc" }],
        select: { slug: true, name: true, updatedAt: true, images: { orderBy: { sortOrder: "asc" }, take: 8, select: { url: true } } }
      }),
      prisma.collection.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
      prisma.category.findMany({ select: { slug: true, updatedAt: true } })
    ]);
    const esc5 = (v) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const abs2 = (u) => {
      const c = u.split("#")[0];
      return /^https?:\/\//i.test(c) ? c : `${base}${c.startsWith("/") ? "" : "/"}${c}`;
    };
    const day = (d) => d.toISOString().slice(0, 10);
    const today = day(/* @__PURE__ */ new Date());
    const fixed = [
      ["/", "daily", "1.0"],
      ["/collections", "weekly", "0.8"],
      ["/collections/all-products", "daily", "0.9"],
      ["/collections/new-in", "daily", "0.8"],
      ["/collections/men", "daily", "0.8"],
      ["/collections/women", "daily", "0.8"],
      ["/pages/about", "monthly", "0.4"],
      ["/pages/track", "monthly", "0.3"],
      ["/policies/shipping-policy", "monthly", "0.4"],
      ["/policies/refund-policy", "monthly", "0.4"],
      ["/policies/terms-of-service", "yearly", "0.3"],
      ["/policies/privacy-policy", "yearly", "0.3"],
      ["/policies/contact", "monthly", "0.4"]
    ];
    const urls = [
      ...fixed.map(([u, f, p]) => `<url><loc>${base}${u}</loc><lastmod>${today}</lastmod><changefreq>${f}</changefreq><priority>${p}</priority></url>`),
      ...[...collections, ...categories].map(
        (c) => `<url><loc>${base}/collections/${esc5(c.slug)}</loc><lastmod>${day(c.updatedAt)}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`
      ),
      ...products.map(
        (p) => `<url><loc>${base}/products/${esc5(p.slug)}</loc><lastmod>${day(p.updatedAt)}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority>${p.images.map((i) => `<image:image><image:loc>${esc5(abs2(i.url))}</image:loc><image:title>${esc5(p.name)}</image:title></image:image>`).join("")}</url>`
      )
    ];
    res.set("Content-Type", "application/xml; charset=utf-8");
    res.set("Cache-Control", "public, max-age=3600");
    res.send(
      `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls.join("")}</urlset>`
    );
  })
);
var currentDir = typeof __dirname !== "undefined" ? __dirname : process.cwd();
var possiblePaths = [
  import_path2.default.resolve(process.cwd(), "frontend/dist"),
  import_path2.default.resolve(currentDir, "frontend/dist"),
  import_path2.default.resolve(currentDir, "../frontend/dist"),
  import_path2.default.resolve(currentDir, "../../frontend/dist"),
  import_path2.default.resolve(process.cwd(), "dist")
];
var frontendDist = possiblePaths.find((p) => {
  try {
    return import_fs4.default.existsSync(import_path2.default.join(p, "index.html"));
  } catch {
    return false;
  }
}) || "";
if (frontendDist) {
  console.log(`\u2713 Serving storefront from: ${frontendDist}`);
  app.use(
    import_express12.default.static(frontendDist, {
      index: false,
      setHeaders: (res, filePath) => {
        if (filePath.includes(`${import_path2.default.sep}assets${import_path2.default.sep}`)) {
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        } else if (filePath.endsWith("sw.js") || filePath.endsWith("index.html") || filePath.endsWith("manifest.json")) {
          res.setHeader("Cache-Control", "no-cache");
        } else {
          res.setHeader("Cache-Control", "public, max-age=86400");
        }
      }
    })
  );
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    if (/\.[a-z0-9]{2,5}$/i.test(req.path)) {
      res.status(404).end();
      return;
    }
    res.setHeader("Cache-Control", "no-cache");
    renderPage(import_path2.default.join(frontendDist, "index.html"), req.path).then(({ status, html }) => {
      res.status(status).type("html").send(html);
    }).catch(() => res.sendFile(import_path2.default.join(frontendDist, "index.html")));
  });
} else {
  console.warn("\u26A0\uFE0F frontend/dist not found. Checked:", possiblePaths);
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.status(503).send("<h1>LEVIX</h1><p>The store is being updated. Please refresh in a moment.</p>");
  });
}
app.use(errorHandler);

// src/server.ts
init_env();
init_db();
init_store();
init_bestsellers();
var import_child_process = require("child_process");
var import_path3 = __toESM(require("path"), 1);
var import_fs5 = __toESM(require("fs"), 1);
function runDbPush() {
  return new Promise((resolve) => {
    const roots = [process.cwd(), import_path3.default.resolve(process.cwd(), "..")];
    const root = roots.find((r) => import_fs5.default.existsSync(import_path3.default.join(r, "node_modules", "prisma", "build", "index.js")));
    const schema = roots.map((r) => import_path3.default.join(r, "prisma", "schema.prisma")).find((f) => import_fs5.default.existsSync(f));
    if (!root || !schema) {
      console.warn("\u26A0\uFE0F Cannot auto-create tables: prisma CLI or schema not found.");
      return resolve(false);
    }
    console.log("\u2026 Creating/updating database tables (prisma db push)\u2026");
    (0, import_child_process.execFile)(
      process.execPath,
      [import_path3.default.join(root, "node_modules", "prisma", "build", "index.js"), "db", "push", "--skip-generate", `--schema=${schema}`],
      { cwd: root, env: process.env, timeout: 12e4 },
      (err, stdout, stderr) => {
        if (err) {
          console.error("\u26A0\uFE0F prisma db push failed:", (stderr || stdout || err.message).toString().slice(-800));
          return resolve(false);
        }
        console.log("\u2713 Database tables are up to date.");
        resolve(true);
      }
    );
  });
}
var rawPort = process.env.PORT || 3e3;
function bootstrap() {
  const isSocket = typeof rawPort === "string" && isNaN(Number(rawPort));
  const port = isSocket ? rawPort : Number(rawPort) || 3e3;
  const server = isSocket ? app.listen(port, () => console.log(`\u2713 LEVIX listening on socket ${port} [${env.NODE_ENV}]`)) : app.listen(port, "0.0.0.0", () => console.log(`\u2713 LEVIX listening on port ${port} [${env.NODE_ENV}]`));
  server.keepAliveTimeout = 65e3;
  server.headersTimeout = 66e3;
  if (!isRazorpayConfigured()) console.warn("\u26A0\uFE0F RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET missing \u2014 checkout is disabled.");
  if (!env.RAZORPAY_WEBHOOK_SECRET) console.warn("\u26A0\uFE0F RAZORPAY_WEBHOOK_SECRET missing \u2014 payment webhooks are disabled.");
  if (!env.FIREBASE_PROJECT_ID) console.warn("\u26A0\uFE0F FIREBASE_PROJECT_ID missing \u2014 sign-in will not work.");
  prisma.$connect().then(async () => {
    console.log("\u2713 Connected to MySQL.");
    onSalesScoresUpdated(() => {
      invalidateHomeCache();
      clearSeoCache();
      broadcastChange("products");
    });
    startSalesScoreJob();
    try {
      await ensureStoreDefaults();
      console.log("\u2713 Store defaults ready.");
    } catch (err) {
      if (["P2021", "P2022"].includes(err?.code) || /does not exist/i.test(err?.message || "")) {
        if (await runDbPush()) {
          try {
            await ensureStoreDefaults();
            console.log("\u2713 Store defaults ready.");
          } catch (e) {
            console.error("\u26A0\uFE0F Store defaults still failing:", e?.message);
          }
        }
      } else {
        console.error("\u26A0\uFE0F Could not prepare store defaults:", err?.message);
      }
    }
  }).catch((err) => {
    const msg = String(err?.message || err);
    console.error("\u26A0\uFE0F Database connection failed:", msg);
    if (/P1000|Authentication failed|Access denied/i.test(msg)) {
      console.error("   \u2192 The DATABASE_URL username or password is wrong. In hPanel \u2192 Databases, copy the exact MySQL username (looks like u123456789_name) and reset its password.");
    }
  });
  const shutdown = (signal) => {
    console.log(`${signal} received \u2014 shutting down gracefully.`);
    server.close(async () => {
      try {
        await prisma.$disconnect();
      } catch {
      }
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 1e4).unref();
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("unhandledRejection", (reason) => console.error("Unhandled promise rejection:", reason));
  return server;
}
var serverInstance = bootstrap();
var server_default = app;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  app,
  serverInstance
});
module.exports = app; module.exports.default = app; module.exports.app = app; module.exports.serverInstance = serverInstance;
