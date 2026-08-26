import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return new Response("Billing is not configured", { status: 501 });
  }

  const signature = req.headers.get("stripe-signature");
  const payload = await req.text();
  if (!signature) return new Response("Missing signature", { status: 400 });

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(payload, signature, secret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        const userId = session.metadata?.userId;
        const customer =
          typeof session.customer === "string"
            ? session.customer
            : session.customer?.id ?? null;
        if (userId && customer) {
          await db.user.update({
            where: { id: userId },
            data: { plan: "PRO", stripeCustomerId: customer },
          });
        }
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const subscription = event.data.object;
        const customer =
          typeof subscription.customer === "string"
            ? subscription.customer
            : subscription.customer.id;
        const isActive = ["active", "trialing", "past_due"].includes(
          subscription.status
        );
        const user = await db.user.findFirst({
          where: { stripeCustomerId: customer },
        });
        if (user) {
          await db.user.update({
            where: { id: user.id },
            data: { plan: isActive ? "PRO" : "FREE" },
          });
        }
        break;
      }
    }
  } catch (err) {
    console.error("Stripe webhook handler error:", err);
    return new Response("Webhook handler failed", { status: 500 });
  }

  return NextResponse.json({ received: true });
}
