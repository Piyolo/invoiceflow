"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  createInvoiceAction,
  type InvoiceFormState,
} from "@/app/actions/invoices";
import { formatMoney } from "@/lib/format";

type Row = { description: string; quantity: string; unitPrice: string };

const inputClass =
  "w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm outline-none placeholder:text-slate-500 focus:border-emerald-500";

const defaultDueDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().slice(0, 10);
};

export function InvoiceForm() {
  const [state, formAction, pending] = useActionState<InvoiceFormState, FormData>(
    createInvoiceAction,
    {}
  );
  const [rows, setRows] = useState<Row[]>([
    { description: "", quantity: "1", unitPrice: "" },
  ]);

  const totalCents = rows.reduce((sum, row) => {
    const qty = parseFloat(row.quantity) || 0;
    const price = parseFloat(row.unitPrice) || 0;
    return sum + Math.round(qty * price * 100);
  }, 0);

  function updateRow(index: number, patch: Partial<Row>) {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, ...patch } : row))
    );
  }

  return (
    <form action={formAction} className="space-y-8">
      <section className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="clientName" className="mb-1 block text-sm text-slate-300">
            Client name *
          </label>
          <input
            id="clientName"
            name="clientName"
            required
            className={inputClass}
            placeholder="Acme Inc."
          />
        </div>
        <div>
          <label htmlFor="clientEmail" className="mb-1 block text-sm text-slate-300">
            Client email
          </label>
          <input
            id="clientEmail"
            name="clientEmail"
            type="email"
            className={inputClass}
            placeholder="billing@acme.com"
          />
        </div>
        <div>
          <label htmlFor="dueDate" className="mb-1 block text-sm text-slate-300">
            Due date *
          </label>
          <input
            id="dueDate"
            name="dueDate"
            type="date"
            required
            defaultValue={defaultDueDate()}
            className={inputClass}
          />
        </div>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-300">Line items</h2>
          <button
            type="button"
            onClick={() =>
              setRows((prev) => [
                ...prev,
                { description: "", quantity: "1", unitPrice: "" },
              ])
            }
            className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold hover:border-emerald-500 hover:text-emerald-300"
          >
            + Add item
          </button>
        </div>

        <div className="space-y-3">
          {rows.map((row, index) => (
            <div
              key={index}
              className="fade-up relative rounded-xl border border-slate-800 bg-slate-900/40 p-4 pr-12"
            >
              <button
                type="button"
                disabled={rows.length === 1}
                onClick={() =>
                  setRows((prev) => prev.filter((_, i) => i !== index))
                }
                className="absolute top-3 right-3 rounded-lg px-2 py-1.5 text-slate-500 transition-colors hover:text-red-400 disabled:opacity-30"
                aria-label="Remove item"
              >
                &#10005;
              </button>

              <input
                name="description"
                required={index === 0}
                value={row.description}
                onChange={(e) => updateRow(index, { description: e.target.value })}
                className={`${inputClass} w-full`}
                placeholder="Description of work"
                aria-label="Description"
              />

              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 block text-xs text-slate-500">
                    Quantity
                  </span>
                  <input
                    name="quantity"
                    type="number"
                    min="0"
                    step="any"
                    value={row.quantity}
                    onChange={(e) =>
                      updateRow(index, { quantity: e.target.value })
                    }
                    className={inputClass}
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs text-slate-500">
                    Unit price ($)
                  </span>
                  <input
                    name="unitPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    value={row.unitPrice}
                    onChange={(e) =>
                      updateRow(index, { unitPrice: e.target.value })
                    }
                    className={inputClass}
                    placeholder="0.00"
                  />
                </label>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 text-right">
          <p className="text-sm text-slate-400">Total</p>
          <p className="text-2xl font-bold">{formatMoney(totalCents)}</p>
        </div>
      </section>

      <section>
        <label htmlFor="notes" className="mb-1 block text-sm text-slate-300">
          Notes (optional)
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          className={inputClass}
          placeholder="Payment terms, thank-you note, bank details..."
        />
      </section>

      {state.error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {state.error}
        </p>
      )}

      <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-end">
        <Link
          href="/dashboard/invoices"
          className="rounded-xl border border-slate-700 px-5 py-2.5 text-center text-sm font-semibold transition-colors hover:border-slate-500"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-slate-950 transition-all hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-60"
        >
          {pending ? "Creating..." : "Create invoice"}
        </button>
      </div>
    </form>
  );
}
