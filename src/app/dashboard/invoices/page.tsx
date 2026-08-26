import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, formatMoney, PRO_PRICE_USD } from "@/lib/format";
import { StatusPill } from "@/components/status-pill";

function totalCents(items: { quantity: number; unitPriceCents: number }[]) {
  return items.reduce(
    (sum, i) => sum + Math.round(i.quantity * i.unitPriceCents),
    0
  );
}

export const metadata = { title: "Invoices — InvoiceFlow" };

export default async function InvoicesPage() {
  const user = await requireUser();

  const invoices = await db.invoice.findMany({
    where: { userId: user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Invoices</h1>
          <p className="mt-1 text-sm text-slate-400">
            {invoices.length} total
            {user.plan === "FREE" &&
              ` · Free plan: 3/month (unlimited on $${PRO_PRICE_USD}/mo Pro)`}
          </p>
        </div>
        <Link
          href="/dashboard/invoices/new"
          className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
        >
          + New invoice
        </Link>
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl border border-slate-800">
        {invoices.length === 0 ? (
          <div className="border-slate-700 p-12 text-center text-slate-400">
            <p className="font-medium">Nothing here yet.</p>
            <p className="mt-1 text-sm">
              Your invoices will appear once you create one.
            </p>
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900 text-xs tracking-wide text-slate-400 uppercase">
              <tr>
                <th className="px-4 py-3">Invoice</th>
                <th className="px-4 py-3">Client</th>
                <th className="hidden px-4 py-3 sm:table-cell">Issued</th>
                <th className="hidden px-4 py-3 sm:table-cell">Due</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-900/40">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-800/40">
                  <td className="px-4 py-3">
                    <Link
                      href={`/dashboard/invoices/${inv.id}`}
                      className="font-mono text-xs text-emerald-300 hover:underline"
                    >
                      {inv.number}
                    </Link>
                  </td>
                  <td className="max-w-44 truncate px-4 py-3">
                    {inv.clientName}
                  </td>
                  <td className="hidden px-4 py-3 text-slate-400 sm:table-cell">
                    {formatDate(inv.issueDate)}
                  </td>
                  <td className="hidden px-4 py-3 text-slate-400 sm:table-cell">
                    {formatDate(inv.dueDate)}
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    {formatMoney(totalCents(inv.items))}
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill status={inv.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/dashboard/invoices/${inv.id}`}
                      className="text-xs text-slate-300 hover:text-white"
                    >
                      View →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
