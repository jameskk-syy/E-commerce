import { NextResponse } from "next/server";
import prisma from "@/libs/prismadb";
import { formatKenyanPhone, isKenyanMobile } from "@/libs/phone";
import { initiateKopoKopoStkPush } from "@/libs/kopokopo";
import { rateLimited, clientIp } from "@/libs/rateLimit";

export const dynamic = "force-dynamic";

/**
 * Find an order the customer tracked: it must have been placed with `phone`
 * and its id must end with the short reference shown on the tracking page.
 */
async function findTracked(phoneRaw: unknown, refRaw: unknown) {
  const phone = formatKenyanPhone(String(phoneRaw || ""));
  const ref = String(refRaw || "").trim().toLowerCase();
  if (!isKenyanMobile(phone) || !/^[a-z0-9]{8}$/.test(ref)) return null;
  const rows = await prisma.order.findMany({
    where: { phoneNumber: phone, id: { endsWith: ref } },
    select: { id: true, amount: true, status: true, customerName: true, customerEmail: true },
    take: 2,
  });
  return rows.length === 1 ? rows[0] : null;
}

/**
 * POST /api/track-order/pay { phone, ref, payPhone? }
 * Sends a new M-Pesa prompt for an unpaid / failed order, to the order's
 * number or to `payPhone`. The order and its amount stay the same.
 */
export async function POST(request: Request) {
  if (rateLimited(`pay:${clientIp(request)}`, 5, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many payment attempts. Please wait a few minutes." }, { status: 429 });
  }

  let body: any = {};
  try {
    body = await request.json();
  } catch {
    /* empty body */
  }

  const order = await findTracked(body.phone, body.ref);
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (order.status === "complete") {
    return NextResponse.json({ error: "This order is already paid." }, { status: 409 });
  }

  const payPhone = formatKenyanPhone(String(body.payPhone || body.phone));
  if (!isKenyanMobile(payPhone)) {
    return NextResponse.json({ error: "Enter a valid M-Pesa number, e.g. 0712 345 678." }, { status: 400 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || "http://localhost:3000";
  const [firstName, ...rest] = (order.customerName || "Customer").trim().split(" ");

  try {
    // Back to pending first, so a late "failed" callback from an older prompt is visible as a retry.
    await prisma.order.update({ where: { id: order.id }, data: { status: "pending" } });

    const stk = await initiateKopoKopoStkPush({
      amount: order.amount,
      phoneNumber: payPhone,
      phone: payPhone,
      firstName: firstName || "Customer",
      lastName: rest.join(" ") || "Client",
      email: order.customerEmail || undefined,
      callbackUrl: `${appUrl}/api/kopokopo/webhook`,
      metadata: { orderId: order.id, app: "Brooklyn Hub Kenya", retry: true },
    });

    if (stk?.requestId) {
      await prisma.order.update({ where: { id: order.id }, data: { paymentIntentId: stk.requestId } });
    }

    return NextResponse.json({
      success: true,
      amount: order.amount,
      sentTo: `${payPhone.slice(0, 7)}•••${payPhone.slice(-2)}`,
    });
  } catch (error: any) {
    console.error("Track-order payment retry failed:", error);
    await prisma.order.update({ where: { id: order.id }, data: { status: "failed" } }).catch(() => {});
    return NextResponse.json({ error: "Couldn’t send the M-Pesa prompt. Please try again." }, { status: 502 });
  }
}

/** GET /api/track-order/pay?phone=…&ref=… : payment status while waiting for the prompt. */
export async function GET(request: Request) {
  if (rateLimited(`paystatus:${clientIp(request)}`, 120, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }
  const url = new URL(request.url);
  const order = await findTracked(url.searchParams.get("phone"), url.searchParams.get("ref"));
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  return NextResponse.json({ payment: order.status });
}
