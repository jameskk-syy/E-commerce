import prisma from "@/libs/prismadb";
import { getPricing } from "@/utils/pricing";

export class CartPricingError extends Error {}

/**
 * Re-prices cart items from the database so customers pay the current
 * price (regular, discounted or flash), never a price sent by the browser.
 * Returns the items with server prices and a flag for flash-sale lines.
 */
export async function priceCart(items: any[]) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new CartPricingError("Your cart is empty.");
  }

  const ids = Array.from(new Set(items.map((i) => String(i?.id || ""))));
  const products = await prisma.product.findMany({ where: { id: { in: ids } } });
  const byId = new Map(products.map((p) => [p.id, p]));
  const now = new Date();

  // Units of each product already claimed at the flash price in this cart.
  const flashUnits = new Map<string, number>();

  const priced = items.map((item) => {
    const product = byId.get(String(item?.id));
    if (!product) {
      throw new CartPricingError(
        `"${item?.name || "An item"}" is no longer available. Please remove it from your cart.`
      );
    }
    if (!product.inStock || product.stockQuantity <= 0) {
      throw new CartPricingError(`"${product.name}" is out of stock.`);
    }

    const quantity = Math.max(1, Math.floor(Number(item?.quantity) || 1));
    const pricing = getPricing(product, now);

    let flashQty = 0;
    if (pricing.isFlash) {
      const already = flashUnits.get(product.id) ?? 0;
      const left =
        pricing.flashRemaining === null ? quantity : Math.max(0, pricing.flashRemaining - already);
      flashQty = Math.min(quantity, left);
      flashUnits.set(product.id, already + flashQty);
    }

    // Units beyond the flash allocation are charged the regular price.
    const regular = getPricing({ ...product, flashSalePrice: null }, now).price;
    const lineTotal = flashQty * pricing.price + (quantity - flashQty) * regular;

    return {
      ...item,
      id: product.id,
      name: product.name,
      quantity,
      price: Math.round((lineTotal / quantity) * 100) / 100,
      flashSaleQty: flashQty,
    };
  });

  const total = priced.reduce((acc, i) => acc + i.price * i.quantity, 0);
  return { items: priced, total: Math.round(total * 100) / 100 };
}
