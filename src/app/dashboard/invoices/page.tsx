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

const FILTERS = ["ALL", "DRAFT", "SENT", "PAID"] as const;

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = await searchParams;

  const raw = String(params.status ?? "ALL").toUpperCase();
  const active = (FILTERS as readonly string[]).includes(raw)
    ? (raw as (typeof FILTERS)[number])
    : "ALL";

  const invoices = await db.invoice.findMany({
    where: { userId: user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  const counts = {
    ALL: invoices.length,
    DRAFT: invoices.filter((i) => i.status === "DRAFT").length,
    SENT: invoices.filter((i) => i.status === "SENT").length,
    PAID: invoices.filter((i) => i.status === "PAID").length,
  };

  const visible =
    active === "ALL"
      ? invoices
      : invoices.filter((inv) => inv.status === active);

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Invoices</h1>
          <p className="mt-1 text-sm text-slate-400">
            {invoices.length} total
            {user.plan === "FREE" &&
              ` · Free plan: 3/month ($${PRO_PRICE_USD}/mo for unlimited)`}
          </p>
        </div>
        <Link
          href="/dashboard/invoices/new"
          className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-all hover:bg-emerald-400 active:scale-[0.98]"
        >
          + New invoice
        </Link>
      </div>

      <div className="fade-up mt-6 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((filter) => (
          <Link
            key={filter}
            href={
              filter === "ALL"
                ? "/dashboard/invoices"
                : `/dashboard/invoices?status=${filter}`
            }
            className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              active === filter
                ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                : "border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200"
            }`}
          >
            {filter[0] + filter.slice(1).toLowerCase()} ({counts[filter]})
          </Link>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-700 p-12 text-center text-slate-400">
          <p className="font-medium">
            {active === "ALL" ? "Nothing here yet." : `No ${active.toLowerCase()} invoices.`}
          </p>
          <p className="mt-1 text-sm">
            {active === "ALL"
              ? "Your invoices will appear once you create one."
              : "Try another filter or create a new invoice."}
          </p>
        </div>
      ) : (
        <>
          {/* Mobile: cards */}
          <ul className="fade-up mt-8 space-y-3 sm:hidden">
            {visible.map((inv) => (
              <li key={inv.id}>
                <Link
                  href={`/dashboard/invoices/${inv.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4 transition-colors active:bg-slate-800"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-emerald-300">
                      {inv.number}
                    </p>
                    <p className="mt-1 truncate font-medium">{inv.clientName}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Due {formatDate(inv.dueDate)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className="font-semibold">
                      {formatMoney(totalCents(inv.items))}
                    </span>
                    <StatusPill status={inv.status} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {/* Desktop: table */}
          <div className="fade-up mt-8 hidden overflow-x-auto rounded-2xl border border-slate-800 sm:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900 text-xs tracking-wide text-slate-400 uppercase">
                <tr>
                  <th className="px-4 py-3">Invoice</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Issued</th>
                  <th className="px-4 py-3">Due</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-slate-900/40">
                {visible.map((inv) => (
                  <tr key={inv.id} className="transition-colors hover:bg-slate-800/40">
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
                    <td className="px-4 py-3 text-slate-400">
                      {formatDate(inv.issueDate)}
                    </td>
                    <td className="px-4 py-3 text-slate-400">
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
          </div>
        </>
      )}
    </div>
  );
}
