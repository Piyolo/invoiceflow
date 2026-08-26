export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse">
      <div className="flex items-center justify-between">
        <div>
          <div className="h-7 w-40 rounded-lg bg-slate-800" />
          <div className="mt-2 h-4 w-56 rounded bg-slate-800/70" />
        </div>
        <div className="h-10 w-32 rounded-xl bg-slate-800" />
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-3 sm:gap-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
          >
            <div className="h-3 w-20 rounded bg-slate-800" />
            <div className="mt-3 h-6 w-28 rounded bg-slate-800" />
          </div>
        ))}
      </div>

      <div className="mt-10">
        <div className="mb-4 h-5 w-36 rounded bg-slate-800" />
        <div className="space-y-2 rounded-2xl border border-slate-800 p-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-4 py-2">
              <div className="h-4 w-full rounded bg-slate-800/70" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
