"use client";

export function PrintButton({ label = "Print / PDF" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold hover:border-slate-500 print:hidden"
    >
      {label}
    </button>
  );
}
