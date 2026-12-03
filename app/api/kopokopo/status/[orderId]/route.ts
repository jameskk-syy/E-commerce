import { NextResponse } from "next/server";
import { getCurrentUser } from "@/actions/getCurrentUser";
import prisma from "@/libs/prismadb";

interface IParams {
  orderId?: string;
}

export async function GET(
  request: Request,
  { params }: { params: IParams }
) {
  try {
    const currentUser = await getCurrentUser();
    const { orderId } = params;

    if (!orderId) {
      return NextResponse.json({ error: "Order ID is required" }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        status: true,
        amount: true,
        currency: true,
        mpesaReceipt: true,
        paymentMethod: true,
        userId: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Guest orders (no userId) are readable by their unguessable order ID, so
    // guest checkout can poll. Orders tied to an account are only visible to
    // that account or an admin.
    if (
      order.userId &&
      order.userId !== currentUser?.id &&
      currentUser?.role !== "ADMIN"
    ) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({
      status: order.status,
      mpesaReceipt: order.mpesaReceipt,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (error: any) {
    console.error("Error fetching order payment status:", error);
    return NextResponse.json(
      { error: error?.message || "Internal server error" },
      { status: 500 }
    );
  }
}

