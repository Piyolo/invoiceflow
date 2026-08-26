import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  startCheckoutAction,
  openBillingPortalAction,
} from "@/app/actions/billing";
import {
  billingEnabled,
} from "@/lib/stripe";
import { FREE_MONTHLY_INVOICE_LIMIT, PRO_PRICE_USD, monthStart } from "@/lib/format";

export const metadata = { title: "Settings — InvoiceFlow" };

const notices: Record<string, { tone: "ok" | "warn"; text: string }> = {
  success: {
    tone: "ok",
    text: "Payment received — welcome to Pro! Your plan is now active.",
  },
  cancelled: { tone: "warn", text: "Checkout cancelled. No charge was made." },
  error: { tone: "warn", text: "Something went wrong starting checkout. Try again." },
  config: {
    tone: "warn",
    text: "Stripe is not configured on this deployment yet (missing STRIPE_SECRET_KEY / STRIPE_PRICE_ID).",
  },
  portal: {
    tone: "warn",
    text: "The Stripe customer portal is not enabled for this account yet. Enable it in Stripe Dashboard → Settings → Billing → Customer portal.",
  },
};

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = await searchParams;

  const noticeKey = String(params.billing ?? params.checkout ?? "");
  const notice = notices[noticeKey];

  const thisMonthCount = await db.invoice.count({
    where: { userId: user.id, createdAt: { gte: monthStart() } },
  });

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">Settings</h1>

      {notice && (
        <p
          className={`mt-4 rounded-xl border px-4 py-3 text-sm ${
            notice.tone === "ok"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border-amber-500/30 bg-amber-500/10 text-amber-200"
          }`}
        >
          {notice.text}
        </p>
      )}

      <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/60 p-8">
        <h2 className="font-semibold">Account</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-400">Name</dt>
            <dd className="font-medium">{user.name}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-400">Email</dt>
            <dd className="font-medium">{user.email}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-400">Business name</dt>
            <dd className="font-medium">{user.businessName ?? "—"}</dd>
          </div>
        </dl>
      </section>

      <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-semibold">
              Plan:{" "}
              <span
                className={
                  user.plan === "PRO" ? "text-emerald-300" : "text-slate-300"
                }
              >
                {user.plan}
              </span>
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {user.plan === "PRO" ? (
                <>Unlimited invoices. Manage or cancel anytime.</>
              ) : (
                <>
                  {thisMonthCount} of {FREE_MONTHLY_INVOICE_LIMIT} invoices used
                  this month.
                </>
              )}
            </p>
          </div>

          {billingEnabled() ? (
            <form
              action={user.plan === "PRO" ? openBillingPortalAction : startCheckoutAction}
            >
              <button
                type="submit"
                className={`rounded-xl px-5 py-2.5 text-sm font-semibold ${
                  user.plan === "PRO"
                    ? "border border-slate-700 hover:border-slate-500"
                    : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                }`}
              >
                {user.plan === "PRO"
                  ? "Manage billing"
                  : `Upgrade to Pro — $${PRO_PRICE_USD}/mo`}
              </button>
            </form>
          ) : (
            <span className="rounded-xl border border-dashed border-slate-700 px-5 py-2.5 text-sm text-slate-500">
              Billing not configured
            </span>
          )}
        </div>
      </section>
    </div>
  );
}
