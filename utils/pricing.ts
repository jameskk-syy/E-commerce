/**
 * Single source of truth for what a product costs right now.
 * Used by the storefront (cards, product page, flash sales page) and by the
 * server when it builds an order, so the price a customer sees is the price
 * they are charged.
 */

type DateLike = Date | string | null | undefined;

export interface PricedProduct {
  price: number;
  compareAtPrice?: number | null;
  flashSalePrice?: number | null;
  flashSaleStart?: DateLike;
  flashSaleEnd?: DateLike;
  flashSaleStock?: number | null;
  flashSaleSold?: number | null;
}

export type FlashStatus = "none" | "upcoming" | "live" | "soldout" | "ended";

export interface Pricing {
  /** What the customer pays now. */
  price: number;
  /** Struck-through price, when the product is discounted. */
  originalPrice: number | null;
  /** Whole-number percentage off, when discounted. */
  discountPercent: number | null;
  isFlash: boolean;
  flashStatus: FlashStatus;
  flashStartsAt: string | null;
  flashEndsAt: string | null;
  /** Units left at the flash price (null = no cap). */
  flashRemaining: number | null;
  flashTotal: number | null;
}

const toTime = (d: DateLike): number | null => {
  if (!d) return null;
  const t = new Date(d).getTime();
  return Number.isNaN(t) ? null : t;
};

const toIso = (d: DateLike): string | null => {
  const t = toTime(d);
  return t === null ? null : new Date(t).toISOString();
};

export function getFlashStatus(p: PricedProduct, now: Date = new Date()): FlashStatus {
  const start = toTime(p.flashSaleStart);
  const end = toTime(p.flashSaleEnd);
  if (p.flashSalePrice == null || start === null || end === null) return "none";
  const t = now.getTime();
  if (t < start) return "upcoming";
  if (t >= end) return "ended";
  if (p.flashSaleStock != null && (p.flashSaleSold ?? 0) >= p.flashSaleStock) {
    return "soldout";
  }
  return "live";
}

export function getPricing(p: PricedProduct, now: Date = new Date()): Pricing {
  const status = getFlashStatus(p, now);
  const isFlash = status === "live";
  const regular = Number(p.price) || 0;
  const compareAt = p.compareAtPrice != null ? Number(p.compareAtPrice) : null;

  const price = isFlash ? Number(p.flashSalePrice) : regular;

  // The "was" price: the higher of the regular price and the compare-at price.
  let original: number | null = null;
  if (isFlash) {
    original = Math.max(regular, compareAt ?? 0);
  } else if (compareAt != null && compareAt > regular) {
    original = compareAt;
  }
  if (original !== null && original <= price) original = null;

  const discountPercent =
    original !== null ? Math.round((1 - price / original) * 100) : null;

  const flashTotal = p.flashSaleStock ?? null;
  const flashRemaining =
    flashTotal !== null ? Math.max(0, flashTotal - (p.flashSaleSold ?? 0)) : null;

  return {
    price,
    originalPrice: original,
    discountPercent: discountPercent && discountPercent > 0 ? discountPercent : null,
    isFlash,
    flashStatus: status,
    flashStartsAt: toIso(p.flashSaleStart),
    flashEndsAt: toIso(p.flashSaleEnd),
    flashRemaining,
    flashTotal,
  };
}
