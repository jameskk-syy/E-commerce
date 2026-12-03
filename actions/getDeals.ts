import prisma from "@/libs/prismadb";
import { getFlashStatus, getPricing } from "@/utils/pricing";

const cardSelect = {
  id: true,
  name: true,
  brand: true,
  category: true,
  price: true,
  inStock: true,
  stockQuantity: true,
  images: true,
  compareAtPrice: true,
  flashSalePrice: true,
  flashSaleStart: true,
  flashSaleEnd: true,
  flashSaleStock: true,
  flashSaleSold: true,
  reviews: { select: { rating: true } },
} as const;

/** Products whose flash sale is live now, soonest-ending first. */
export async function getLiveFlashSales(limit?: number) {
  const now = new Date();
  try {
    const rows = await prisma.product.findMany({
      where: {
        flashSalePrice: { not: null },
        flashSaleStart: { lte: now },
        flashSaleEnd: { gt: now },
      },
      orderBy: { flashSaleEnd: "asc" },
      select: cardSelect,
    });
    const live = rows.filter((p) => getFlashStatus(p, now) === "live");
    return typeof limit === "number" ? live.slice(0, limit) : live;
  } catch (error) {
    console.error("Error fetching flash sales:", error);
    return [];
  }
}

/** Flash sales that have not started yet, soonest first. */
export async function getUpcomingFlashSales(limit = 20) {
  const now = new Date();
  try {
    return await prisma.product.findMany({
      where: { flashSalePrice: { not: null }, flashSaleStart: { gt: now } },
      orderBy: { flashSaleStart: "asc" },
      take: limit,
      select: cardSelect,
    });
  } catch (error) {
    console.error("Error fetching upcoming flash sales:", error);
    return [];
  }
}

/** Discounted products (compare-at price above the selling price), biggest discount first. */
export async function getDiscountedProducts(limit = 12) {
  try {
    const rows = await prisma.product.findMany({
      where: { compareAtPrice: { not: null }, inStock: true },
      select: cardSelect,
    });
    return rows
      .map((p) => ({ p, pct: getPricing(p).discountPercent ?? 0 }))
      .filter((x) => x.pct > 0)
      .sort((a, b) => b.pct - a.pct)
      .slice(0, limit)
      .map((x) => x.p);
  } catch (error) {
    console.error("Error fetching discounted products:", error);
    return [];
  }
}
