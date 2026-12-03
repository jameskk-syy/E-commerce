import { NextResponse } from "next/server";
import prisma from "@/libs/prismadb";
import { formatKenyanPhone, isKenyanMobile } from "@/libs/phone";
import { rateLimited, clientIp } from "@/libs/rateLimit";

export const dynamic = "force-dynamic";

/**
 * POST /api/track-order { phone }
 * Orders paid (or being paid) with this M-Pesa number, newest first.
 * Returns progress only: no name, email, address or receipt number.
 */
export async function POST(request: Request) {
  // Per-IP limit so phone numbers can't be enumerated quickly.
  if (rateLimited(`track:${clientIp(request)}`, 10, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many lookups. Please wait a few minutes and try again." }, { status: 429 });
  }

  let phone = "";
  try {
    phone = formatKenyanPhone(String((await request.json())?.phone || ""));
  } catch {
    /* handled below */
  }
  if (!isKenyanMobile(phone)) {
    return NextResponse.json({ error: "Enter the M-Pesa number you paid with, e.g. 0712 345 678." }, { status: 400 });
  }

  const rows = await prisma.order.findMany({
    where: { phoneNumber: phone },
    orderBy: { createDate: "desc" },
    take: 20,
    select: { id: true, amount: true, status: true, deliveryStatus: true, createDate: true, products: true },
  });

  const orders = rows.map((o) => ({
    ref: o.id.slice(-8).toUpperCase(),
    amount: o.amount,
    payment: o.status, // pending | complete | failed
    delivery: o.deliveryStatus || "pending", // pending | dispatched | delivered
    placedAt: o.createDate.toISOString(),
    items: (Array.isArray(o.products) ? (o.products as any[]) : []).map((p) => ({
      name: String(p?.name ?? "Item"),
      quantity: Number(p?.quantity ?? 1),
      image: p?.selectedImg?.image ?? null,
    })),
  }));

  return NextResponse.json({ phone: `${phone.slice(0, 7)}•••${phone.slice(-2)}`, orders });
}
