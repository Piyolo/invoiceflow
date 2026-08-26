import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import { DashboardNav } from "@/components/dashboard-nav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="flex items-center justify-between border-b border-slate-800 px-6 py-4 lg:w-60 lg:flex-col lg:items-stretch lg:justify-start lg:border-b-0 lg:border-r lg:py-8 print:hidden">
        <Link href="/" className="text-lg font-bold tracking-tight">
          Invoice<span className="text-emerald-400">Flow</span>
        </Link>
        <div className="lg:mt-10">
          <DashboardNav />
        </div>
        <div className="hidden lg:mt-auto lg:block">
          <div className="mb-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="mt-0.5 truncate text-xs text-slate-500">{user.email}</p>
            <span
              className={`mt-2 inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                user.plan === "PRO"
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                  : "border-slate-600 bg-slate-800 text-slate-300"
              }`}
            >
              {user.plan} PLAN
            </span>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-400 hover:bg-slate-800/50 hover:text-slate-100"
            >
              Log out
            </button>
          </form>
        </div>
      </aside>

      <header className="flex items-center justify-between border-b border-slate-800 px-6 py-3 lg:hidden print:hidden">
        <span
          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
            user.plan === "PRO"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
              : "border-slate-600 bg-slate-800 text-slate-300"
          }`}
        >
          {user.plan === "PRO" ? "PRO" : "FREE"}
        </span>
        <form action={logoutAction}>
          <button type="submit" className="text-sm text-slate-400">
            Log out
          </button>
        </form>
      </header>

      <main className="min-w-0 flex-1 p-6 lg:p-10">{children}</main>
    </div>
  );
}
