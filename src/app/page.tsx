import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { FREE_MONTHLY_INVOICE_LIMIT, PRO_PRICE_USD } from "@/lib/format";

const features = [
  {
    title: "Invoices in seconds",
    body: "Clean line-item editor with automatic numbering and totals. No spreadsheets, no Word templates.",
  },
  {
    title: "Know who owes you",
    body: "Every invoice moves through Draft, Sent, and Paid so you always know exactly what is outstanding.",
  },
  {
    title: "Built for getting paid",
    body: "Due dates, client emails, and notes on every invoice. Fewer excuses, faster payments.",
  },
];

export default async function LandingPage() {
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="text-lg font-bold tracking-tight">
          Invoice<span className="text-emerald-400">Flow</span>
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          <a href="#pricing" className="hidden text-slate-300 hover:text-white sm:inline">
            Pricing
          </a>
          {user ? (
            <Link
              href="/dashboard"
              className="rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-slate-300 hover:text-white">
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
              >
                Get started
              </Link>
            </>
          )}
        </nav>
      </header>

      <main>
        <section className="mx-auto max-w-3xl px-6 pt-16 pb-16 text-center sm:pt-20">
          <p
            className="fade-up mb-4 inline-block rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300"
            style={{ animationDelay: "0ms" }}
          >
            Simple invoicing for freelancers &amp; small businesses
          </p>
          <h1
            className="fade-up text-4xl font-extrabold tracking-tight sm:text-6xl"
            style={{ animationDelay: "80ms" }}
          >
            Get paid faster.
            <br />
            <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
              Stop chasing invoices.
            </span>
          </h1>
          <p
            className="fade-up mx-auto mt-6 max-w-xl text-base text-slate-400 sm:text-lg"
            style={{ animationDelay: "160ms" }}
          >
            Create professional invoices in seconds, track every dollar owed to
            you, and upgrade when your business grows.
          </p>
          <div
            className="fade-up mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4"
            style={{ animationDelay: "240ms" }}
          >
            <Link
              href={user ? "/dashboard/invoices/new" : "/signup"}
              className="w-full rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-slate-950 transition-all hover:bg-emerald-400 active:scale-[0.98] sm:w-auto"
            >
              Create your first invoice
            </Link>
            <a
              href="#pricing"
              className="w-full rounded-xl border border-slate-700 px-6 py-3 font-semibold text-slate-200 transition-colors hover:border-slate-500 active:scale-[0.98] sm:w-auto"
            >
              See pricing
            </a>
          </div>
        </section>

        <section className="mx-auto grid max-w-5xl gap-4 px-6 pb-24 sm:grid-cols-3 sm:gap-6">
          {features.map((f, i) => (
            <div
              key={f.title}
              className="fade-up rounded-2xl border border-slate-800 bg-slate-900/60 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-slate-600"
              style={{ animationDelay: `${200 + i * 90}ms` }}
            >
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {f.body}
              </p>
            </div>
          ))}
        </section>

        <section id="pricing" className="mx-auto max-w-4xl px-6 pb-28">
          <h2 className="text-center text-3xl font-bold">Simple pricing</h2>
          <p className="mt-2 text-center text-slate-400">
            Start free. Upgrade only when you need more.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-6">
            <div className="fade-up rounded-2xl border border-slate-800 bg-slate-900/60 p-8 transition-all duration-300 hover:-translate-y-1 hover:border-slate-600" style={{ animationDelay: "260ms" }}>
              <h3 className="font-semibold">Free</h3>
              <p className="mt-2 text-4xl font-extrabold">$0</p>
              <ul className="mt-6 space-y-3 text-sm text-slate-300">
                <li>&#10003; {FREE_MONTHLY_INVOICE_LIMIT} invoices per month</li>
                <li>&#10003; Client tracking &amp; statuses</li>
                <li>&#10003; Unlimited clients</li>
              </ul>
              <Link
                href="/signup"
                className="mt-8 block rounded-xl border border-slate-700 py-3 text-center font-semibold hover:border-slate-500"
              >
                Start free
              </Link>
            </div>
            <div
              className="fade-up relative rounded-2xl border border-emerald-500/40 bg-emerald-500/5 p-8 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400"
              style={{ animationDelay: "340ms" }}
            >
              <span className="absolute -top-3 left-8 rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-slate-950">
                MOST POPULAR
              </span>
              <h3 className="font-semibold">Pro</h3>
              <p className="mt-2 text-4xl font-extrabold">
                ${PRO_PRICE_USD}
                <span className="text-base font-medium text-slate-400">/mo</span>
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-300">
                <li>&#10003; Unlimited invoices</li>
                <li>&#10003; Everything in Free</li>
                <li>&#10003; Manage billing anytime</li>
                <li>&#10003; Priority support</li>
              </ul>
              <Link
                href="/signup"
                className="mt-8 block rounded-xl bg-emerald-500 py-3 text-center font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Go Pro
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800 py-8 text-center text-sm text-slate-500">
        &copy; {new Date().getFullYear()} InvoiceFlow. All rights reserved.
      </footer>
    </div>
  );
}
