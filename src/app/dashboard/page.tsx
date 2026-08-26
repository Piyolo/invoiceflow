import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  formatDate,
  formatMoney,
  FREE_MONTHLY_INVOICE_LIMIT,
  monthStart,
} from "@/lib/format";
import { StatusPill } from "@/components/status-pill";

function totalCents(items: { quantity: number; unitPriceCents: number }[]) {
  return items.reduce((sum, i) => sum + Math.round(i.quantity * i.unitPriceCents), 0);
}

export default async function DashboardPage() {
  const user = await requireUser();

  const invoices = await db.invoice.findMany({
    where: { userId: user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  const outstandingCents = invoices
    .filter((inv) => inv.status !== "PAID")
    .reduce((sum, inv) => sum + totalCents(inv.items), 0);
  const collectedCents = invoices
    .filter((inv) => inv.status === "PAID")
    .reduce((sum, inv) => sum + totalCents(inv.items), 0);
  const thisMonthCount = invoices.filter(
    (inv) => inv.createdAt >= monthStart()
  ).length;

  const stats = [
    { label: "Outstanding", value: formatMoney(outstandingCents) },
    { label: "Collected", value: formatMoney(collectedCents) },
    {
      label: "This month",
      value:
        user.plan === "PRO"
          ? `${thisMonthCount} invoices`
          : `${thisMonthCount} / ${FREE_MONTHLY_INVOICE_LIMIT}`,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            Hi{user.name ? `, ${user.name.split(" ")[0]}` : ""} 👋
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Here is where your money stands.
          </p>
        </div>
        <Link
          href="/dashboard/invoices/new"
          className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
        >
          + New invoice
        </Link>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-3 sm:gap-4">
        {stats.map((stat, i) => (
          <div
            key={stat.label}
            className="fade-up rounded-2xl border border-slate-800 bg-slate-900/60 p-5 transition-colors hover:border-slate-600 sm:p-6"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <p className="text-xs font-medium tracking-wide text-slate-400 uppercase">
              {stat.label}
            </p>
            <p className="mt-2 text-xl font-bold sm:text-2xl">{stat.value}</p>
          </div>
        ))}
      </div>

      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">Recent invoices</h2>
          <Link
            href="/dashboard/invoices"
            className="text-sm text-emerald-400 hover:underline"
          >
            View all
          </Link>
        </div>

        {invoices.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 p-12 text-center text-slate-400">
            <p className="font-medium">No invoices yet.</p>
            <p className="mt-1 text-sm">
              Create your first invoice and start tracking what you are owed.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900 text-xs tracking-wide text-slate-400 uppercase">
                <tr>
                  <th className="px-4 py-3">Invoice</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="hidden px-4 py-3 sm:table-cell">Due</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-slate-900/40">
                {invoices.slice(0, 5).map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <Link
                        href={`/dashboard/invoices/${inv.id}`}
                        className="font-mono text-xs text-emerald-300 hover:underline"
                      >
                        {inv.number}
                      </Link>
                    </td>
                    <td className="max-w-40 truncate px-4 py-3">
                      {inv.clientName}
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
