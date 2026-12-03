/**
 * Fills the store with the sample data used in the storefront designs:
 * categories, products (with icon images), live flash sales, discounts and
 * the three home banners.
 *
 *   npm run seed:design
 *
 * Safe to run more than once: rows are matched by name/title and updated,
 * nothing existing is deleted. Flash sales are re-timed to start now and
 * end in 3 days on every run.
 *
 * The deal columns are written with raw SQL so this works even if the
 * generated Prisma client is older than the schema.
 */
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// ---- Icon images (SVG data URIs, so no image hosting is needed) ----------
const PATHS = {
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  laptop: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
  audio: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  tv: '<rect x="2.5" y="4" width="19" height="13" rx="1.5"/><path d="M8 21h8M12 17v4"/>',
  gaming: '<path d="M7 8h10a4 4 0 0 1 4 4v1a3 3 0 0 1-5.4 1.8L14.5 13h-5l-1.1 1.8A3 3 0 0 1 3 13v-1a4 4 0 0 1 4-4z"/><path d="M7.5 10.5v3M6 12h3"/><circle cx="16" cy="11" r=".6"/><circle cx="17.5" cy="12.8" r=".6"/>',
  watch: '<rect x="6.5" y="6" width="11" height="12" rx="3"/><path d="M9 6l.6-3.5h4.8L15 6M9 18l.6 3.5h4.8L15 18M12 9.5V12l1.5 1"/>',
  power: '<rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M13 7l-3 5h4l-3 5"/>',
  camera: '<path d="M4 8h3l1.5-2.5h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
};

const icon = (kind, stroke = "#14201C", size = 240) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${PATHS[kind]}</svg>`
  );

// ---- Data -----------------------------------------------------------------
const CATEGORIES = [
  ["Phones", "phone"],
  ["Laptops", "laptop"],
  ["Audio", "audio"],
  ["TVs", "tv"],
  ["Gaming", "gaming"],
  ["Wearables", "watch"],
  ["Power & Charging", "power"],
  ["Cameras", "camera"],
];
const KIND = Object.fromEntries(CATEGORIES);

// name, category, price, compareAt (discount), flash: [price, stock, sold]
const PRODUCTS = [
  ["Smartphone 6.6\" 128GB, 50MP camera", "Phones", 21999, 26999, [17499, 40, 28]],
  ["Smartphone 6.1\" 256GB, dual SIM", "Phones", 54999, 62999, null],
  ["Budget smartphone 6.5\" 64GB", "Phones", 11499, null, [8999, 30, 12]],
  ["Laptop 14\" Core i5, 8GB / 512GB SSD", "Laptops", 64999, 74999, [57999, 15, 9]],
  ["Laptop 15.6\" Ryzen 5, 16GB / 512GB", "Laptops", 79999, 89999, null],
  ["Wireless earbuds with noise cancelling", "Audio", 3499, 4999, [2499, 60, 41]],
  ["Bluetooth speaker, 20W waterproof", "Audio", 4299, 5499, null],
  ["Soundbar 2.1 with subwoofer", "Audio", 15999, 19999, [12999, 20, 6]],
  ["Smart TV 43\" Full HD", "TVs", 32999, 38999, [27999, 12, 7]],
  ["Smart TV 55\" 4K UHD", "TVs", 58999, 66999, null],
  ["Game controller, wireless", "Gaming", 5499, 6499, [3999, 35, 19]],
  ["Gaming headset with mic", "Gaming", 3899, null, null],
  ["Smartwatch with heart-rate & GPS", "Wearables", 6999, 8999, [4999, 25, 18]],
  ["Fitness band, AMOLED", "Wearables", 2999, 3999, null],
  ["Power bank 20,000mAh fast charge", "Power & Charging", 2799, 3499, [1999, 80, 52]],
  ["65W USB-C GaN charger", "Power & Charging", 2499, 2999, null],
  ["Action camera 4K, waterproof", "Cameras", 9999, 12999, [7999, 18, 5]],
  ["Mirrorless camera 24MP kit", "Cameras", 89999, 99999, null],
];

const BANNERS = [
  {
    title: "Checkout in one tap with an M-Pesa prompt",
    subtitle: "Pay on your phone. No card needed.",
    badge: "Pay with M-Pesa",
    discount: "Shop flash deals",
    link: "/flash-sales",
    image: icon("bolt", "#F5C542"),
  },
  {
    title: "Laptops for work & study",
    subtitle: null,
    badge: "New season",
    discount: "Shop laptops",
    link: "/?category=Laptops",
    image: icon("laptop", "#0B6E4F"),
  },
  {
    title: "Earbuds, speakers & soundbars",
    subtitle: null,
    badge: "Weekend audio",
    discount: "Shop audio",
    link: "/?category=Audio",
    image: icon("audio", "#B83A10"),
  },
];

// ---- Seed -------------------------------------------------------------------
async function main() {
  console.log("[seed:design] Categories…");
  for (const [name] of CATEGORIES) {
    await prisma.category.upsert({ where: { name }, update: {}, create: { name } });
  }

  console.log("[seed:design] Products…");
  const now = new Date();
  const start = new Date(now.getTime() - 60 * 60 * 1000);
  const end = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

  for (const [name, category, price, compareAt, flash] of PRODUCTS) {
    const images = [{ color: "Default", colorCode: "#14201C", image: icon(KIND[category]) }];
    const base = {
      description: `${name}. Sold by Brooklyn Hub with delivery across Kenya and M-Pesa checkout.`,
      price,
      brand: "Brooklyn Hub",
      category,
      inStock: true,
      stockQuantity: 50,
      images,
    };

    const existing = await prisma.product.findFirst({ where: { name }, select: { id: true } });
    const id = existing
      ? (await prisma.product.update({ where: { id: existing.id }, data: base, select: { id: true } })).id
      : (await prisma.product.create({ data: { name, ...base }, select: { id: true } })).id;

    await prisma.$executeRawUnsafe(
      "UPDATE `Product` SET compareAtPrice = ?, flashSalePrice = ?, flashSaleStart = ?, flashSaleEnd = ?, flashSaleStock = ?, flashSaleSold = ? WHERE id = ?",
      compareAt,
      flash ? flash[0] : null,
      flash ? start : null,
      flash ? end : null,
      flash ? flash[1] : null,
      flash ? flash[2] : 0,
      id
    );
  }

  console.log("[seed:design] Banners…");
  // Oldest first, so the M-Pesa hero (newest) leads the "createdAt desc" list.
  for (let i = BANNERS.length - 1; i >= 0; i--) {
    const b = BANNERS[i];
    const existing = await prisma.banner.findFirst({ where: { title: b.title }, select: { id: true } });
    const createdAt = new Date(now.getTime() - i * 1000);
    if (existing) {
      await prisma.banner.update({ where: { id: existing.id }, data: { ...b, active: true, createdAt } });
    } else {
      await prisma.banner.create({ data: { ...b, active: true, createdAt } });
    }
  }

  const flashCount = PRODUCTS.filter((p) => p[4]).length;
  console.log(
    `[seed:design] Done: ${CATEGORIES.length} categories, ${PRODUCTS.length} products (${flashCount} on flash sale until ${end.toLocaleString()}), ${BANNERS.length} banners.`
  );
}

main()
  .catch((e) => {
    console.error("[seed:design] Failed:", e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
