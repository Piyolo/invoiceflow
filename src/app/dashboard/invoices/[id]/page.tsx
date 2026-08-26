import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, formatMoney } from "@/lib/format";
import {
  setInvoiceStatusAction,
  deleteInvoiceAction,
} from "@/app/actions/invoices";
import { StatusPill } from "@/components/status-pill";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { PrintButton } from "@/components/print-button";

function totalCents(items: { quantity: number; unitPriceCents: number }[]) {
  return items.reduce(
    (sum, i) => sum + Math.round(i.quantity * i.unitPriceCents),
    0
  );
}

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();

  const invoice = await db.invoice.findFirst({
    where: { id, userId: user.id },
    include: { items: true },
  });
  if (!invoice) notFound();

  const total = totalCents(invoice.items);

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/dashboard/invoices"
        className="text-sm text-slate-400 hover:text-white print:hidden"
      >
        ← All invoices
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-mono text-xl font-bold">{invoice.number}</h1>
          <div className="mt-2 flex items-center gap-3 text-sm text-slate-400">
            <StatusPill status={invoice.status} />
            <span>
              Issued {formatDate(invoice.issueDate)} · Due{" "}
              {formatDate(invoice.dueDate)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 print:hidden">
          <PrintButton />
          {invoice.status !== "SENT" && (
            <form action={setInvoiceStatusAction}>
              <input type="hidden" name="id" value={invoice.id} />
              <input type="hidden" name="status" value="SENT" />
              <button
                type="submit"
                className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-500/20"
              >
                Mark sent
              </button>
            </form>
          )}
          {invoice.status !== "PAID" && (
            <form action={setInvoiceStatusAction}>
              <input type="hidden" name="id" value={invoice.id} />
              <input type="hidden" name="status" value="PAID" />
              <button
                type="submit"
                className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/20"
              >
                Mark paid
              </button>
            </form>
          )}
          <form action={deleteInvoiceAction}>
            <input type="hidden" name="id" value={invoice.id} />
            <ConfirmSubmit
              message={`Delete ${invoice.number}? This cannot be undone.`}
              className="rounded-lg px-3 py-2 text-sm text-slate-500 hover:text-red-400"
            >
              Delete
            </ConfirmSubmit>
          </form>
        </div>
      </div>

      <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/60 p-8 print:rounded-none print:border-slate-300 print:bg-white">
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-xs tracking-wide text-slate-500 uppercase">From</p>
            <p className="mt-1 font-medium">{user.businessName || user.name}</p>
            <p className="text-sm text-slate-400">{user.email}</p>
          </div>
          <div>
            <p className="text-xs tracking-wide text-slate-500 uppercase">Bill to</p>
            <p className="mt-1 font-medium">{invoice.clientName}</p>
            {invoice.clientEmail && (
              <p className="text-sm text-slate-400">{invoice.clientEmail}</p>
            )}
          </div>
        </div>

        <table className="mt-8 w-full text-left text-sm">
          <thead className="border-b border-slate-800 text-xs tracking-wide text-slate-500 uppercase">
            <tr>
              <th className="py-2">Description</th>
              <th className="py-2 text-right">Qty</th>
              <th className="py-2 text-right">Unit price</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {invoice.items.map((item) => (
              <tr key={item.id}>
                <td className="py-3 pr-4">{item.description}</td>
                <td className="py-3 text-right text-slate-400">{item.quantity}</td>
                <td className="py-3 text-right text-slate-400">
                  {formatMoney(item.unitPriceCents)}
                </td>
                <td className="py-3 text-right font-medium">
                  {formatMoney(Math.round(item.quantity * item.unitPriceCents))}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-slate-700">
              <td colSpan={3} className="pt-4 text-right text-slate-400">
                Total
              </td>
              <td className="pt-4 text-right text-lg font-bold">
                {formatMoney(total)}
              </td>
            </tr>
          </tfoot>
        </table>

        {invoice.notes && (
          <div className="mt-8 border-t border-slate-800 pt-6">
            <p className="text-xs tracking-wide text-slate-500 uppercase">
              Notes
            </p>
            <p className="mt-2 text-sm whitespace-pre-line text-slate-300">
              {invoice.notes}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
