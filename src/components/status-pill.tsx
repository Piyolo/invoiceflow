const styles: Record<string, string> = {
  DRAFT: "border-slate-600 bg-slate-800 text-slate-300",
  SENT: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  PAID: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
};

export function StatusPill({ status }: { status: string }) {
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        styles[status] ?? styles.DRAFT
      }`}
    >
      {status}
    </span>
  );
}
