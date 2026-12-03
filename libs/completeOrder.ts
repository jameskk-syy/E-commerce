import { Prisma } from "@prisma/client";
import prisma from "@/libs/prismadb";

/**
 * Marks an order as paid ("complete") and takes its items out of stock.
 *
 * Only the call that actually moves the order to "complete" adjusts stock,
 * so webhook retries or duplicate callbacks never deduct an order twice.
 * Returns true when this call completed the order.
 */
export async function completeOrder(
  orderId: string,
  data: Prisma.OrderUpdateManyMutationInput = {}
): Promise<boolean> {
  const { count } = await prisma.order.updateMany({
    where: { id: orderId, status: { not: "complete" } },
    data: { ...data, status: "complete" },
  });
  if (count === 0) return false;

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { products: true },
  });
  const items = Array.isArray(order?.products) ? (order!.products as any[]) : [];

  for (const item of items) {
    const id = item?.id ? String(item.id) : "";
    const qty = Math.max(0, Math.floor(Number(item?.quantity) || 0));
    const flashQty = Math.max(0, Math.floor(Number(item?.flashSaleQty) || 0));
    if (!id || qty === 0) continue;

    try {
      // Deduct the units bought, never going below zero.
      const { count: deducted } = await prisma.product.updateMany({
        where: { id, stockQuantity: { gte: qty } },
        data: { stockQuantity: { decrement: qty } },
      });
      if (deducted === 0) {
        await prisma.product.updateMany({ where: { id }, data: { stockQuantity: 0 } });
      }
      // Sold out: hide from "in stock" listings.
      await prisma.product.updateMany({
        where: { id, stockQuantity: { lte: 0 } },
        data: { inStock: false },
      });
      if (flashQty > 0) {
        await prisma.product.updateMany({
          where: { id },
          data: { flashSaleSold: { increment: flashQty } },
        });
      }
    } catch (e) {
      console.error(`[Order ${orderId}] stock update failed for product ${id}`, e);
    }
  }
  return true;
}
