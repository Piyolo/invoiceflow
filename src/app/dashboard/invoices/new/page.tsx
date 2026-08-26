import { requireUser } from "@/lib/auth";
import { FREE_MONTHLY_INVOICE_LIMIT, monthStart } from "@/lib/format";
import { db } from "@/lib/db";
import { InvoiceForm } from "@/components/invoice-form";

export const metadata = { title: "New invoice — InvoiceFlow" };

export default async function NewInvoicePage() {
  const user = await requireUser();

  let usageNote: string | null = null;
  if (user.plan === "FREE") {
    const thisMonth = await db.invoice.count({
      where: { userId: user.id, createdAt: { gte: monthStart() } },
    });
    const remaining = FREE_MONTHLY_INVOICE_LIMIT - thisMonth;
    usageNote =
      remaining > 0
        ? `Free plan: ${remaining} of ${FREE_MONTHLY_INVOICE_LIMIT} invoices left this month.`
        : `Free plan monthly limit reached. Upgrade to Pro on the Settings page to keep invoicing.`;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">New invoice</h1>
      {usageNote && (
        <p
          className={`mt-3 rounded-xl border px-4 py-3 text-sm ${
            usageNote.includes("limit reached")
              ? "border-red-500/30 bg-red-500/10 text-red-300"
              : "border-slate-800 bg-slate-900/60 text-slate-400"
          }`}
        >
          {usageNote}
        </p>
      )}
      <div className="mt-8">
        <InvoiceForm />
      </div>
    </div>
  );
}
