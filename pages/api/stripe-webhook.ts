import prisma from "@/libs/prismadb";
import { completeOrder } from "@/libs/completeOrder";
import { buffer } from "micro";
import { NextApiRequest, NextApiResponse } from "next";
import Stripe from "stripe";

export const config = {
  api: {
    bodyParser: false,
  },
};

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: "2023-10-16",
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const buf = await buffer(req); //buffer enables reading of raw data
  const sig = req.headers["stripe-signature"];
  if (!sig) {
    return res.status(400).send("Missing the stripe signature");
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      buf,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error) {
    return res.status(400).send("webhook error" + error);
  }

  //check for the different events
  switch (event.type) {
    case "charge.succeeded":
      const charge: any = event.data.object as Stripe.Charge;

      if (typeof charge.payment_intent === "string") {
        const order = await prisma.order.findUnique({
          where: { paymentIntentId: charge.payment_intent },
          select: { id: true },
        });
        if (order) {
          // Marks the order paid and deducts stock (once, even if Stripe retries).
          await completeOrder(order.id, { address: charge.shipping?.address });
        }
      }

      break;
    default:
      console.log("unhandled event type", event.type);
  }

  return res.json({ received: true });
}
