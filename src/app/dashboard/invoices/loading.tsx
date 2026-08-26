export default function InvoicesLoading() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-7 w-32 rounded-lg bg-slate-800" />
        <div className="h-10 w-32 rounded-xl bg-slate-800" />
      </div>

      <div className="mt-6 flex gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-8 w-24 rounded-full bg-slate-800" />
        ))}
      </div>

      <div className="mt-8 space-y-3 sm:hidden">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
          >
            <div className="h-3 w-24 rounded bg-slate-800" />
            <div className="mt-2 h-4 w-36 rounded bg-slate-800" />
          </div>
        ))}
      </div>

      <div className="mt-8 hidden rounded-2xl border border-slate-800 p-4 sm:block">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-4 py-3">
            <div className="h-4 w-full rounded bg-slate-800/70" />
          </div>
        ))}
      </div>
    </div>
  );
}
