import { getCurrentUser } from "@/actions/getCurrentUser";
import prisma from "@/libs/prismadb";
import { NextResponse } from "next/server";

const num = (v: any): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
};

const date = (v: any): Date | null => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? (new Date(NaN) as Date) : d;
};

const bad = (error: string) => NextResponse.json({ error }, { status: 400 });

/**
 * Set or clear a product's discount and flash sale.
 * Body: { compareAtPrice, flash: null | { price, start, end, stock }, resetSold? }
 * Any field set to null clears it.
 */
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const product = await prisma.product.findUnique({ where: { id: params.id } });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const body = await request.json().catch(() => ({}));
  const data: any = {};

  if ("compareAtPrice" in body) {
    const compareAt = num(body.compareAtPrice);
    if (Number.isNaN(compareAt)) return bad("Original price must be a number.");
    if (compareAt !== null && compareAt <= product.price) {
      return bad(
        `Original price must be higher than the selling price (KES ${product.price.toLocaleString()}).`
      );
    }
    data.compareAtPrice = compareAt;
  }

  if ("flash" in body) {
    if (body.flash === null) {
      Object.assign(data, {
        flashSalePrice: null,
        flashSaleStart: null,
        flashSaleEnd: null,
        flashSaleStock: null,
        flashSaleSold: 0,
      });
    } else {
      const price = num(body.flash?.price);
      const start = date(body.flash?.start);
      const end = date(body.flash?.end);
      const stock = num(body.flash?.stock);

      if (price === null || Number.isNaN(price) || price <= 0) {
        return bad("Enter a flash sale price above 0.");
      }
      if (price >= product.price) {
        return bad(
          `Flash price must be lower than the selling price (KES ${product.price.toLocaleString()}).`
        );
      }
      if (!start || !end || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        return bad("Choose when the flash sale starts and ends.");
      }
      if (end <= start) return bad("The flash sale must end after it starts.");
      if (end <= new Date()) return bad("The end time is already in the past.");
      if (stock !== null && (Number.isNaN(stock) || stock < 1 || !Number.isInteger(stock))) {
        return bad("Flash stock must be a whole number of at least 1, or left empty.");
      }

      Object.assign(data, {
        flashSalePrice: price,
        flashSaleStart: start,
        flashSaleEnd: end,
        flashSaleStock: stock,
      });
      if (body.resetSold) data.flashSaleSold = 0;
    }
  }

  if (Object.keys(data).length === 0) return bad("Nothing to update.");

  const updated = await prisma.product.update({ where: { id: product.id }, data });
  return NextResponse.json(updated);
}
