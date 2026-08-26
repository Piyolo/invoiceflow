"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getStripe, billingEnabled } from "@/lib/stripe";

function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

export async function startCheckoutAction() {
  const user = await requireUser();
  const stripe = getStripe();

  if (!stripe || !billingEnabled()) redirect("/dashboard/settings?billing=config");

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: user.stripeCustomerId ?? undefined,
    customer_email: user.stripeCustomerId ? undefined : user.email,
    line_items: [
      { price: process.env.STRIPE_PRICE_ID as string, quantity: 1 },
    ],
    success_url: `${appUrl()}/dashboard/settings?checkout=success`,
    cancel_url: `${appUrl()}/dashboard/settings?checkout=cancelled`,
    metadata: { userId: user.id },
    subscription_data: { metadata: { userId: user.id } },
  });

  if (session.url) redirect(session.url);
  redirect("/dashboard/settings?checkout=error");
}

export async function openBillingPortalAction() {
  const user = await requireUser();
  const stripe = getStripe();

  if (!stripe || !user.stripeCustomerId)
    redirect("/dashboard/settings?billing=config");

  let url: string | null = null;
  try {
    const origin = (await headers()).get("origin") ?? appUrl();
    const portal = await stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: `${origin}/dashboard/settings`,
    });
    url = portal.url;
  } catch {
    // Portal not configured for this Stripe account yet
    redirect("/dashboard/settings?billing=portal");
  }

  if (!url) redirect("/dashboard/settings?billing=portal");
  redirect(url);
}
