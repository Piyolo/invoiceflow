# InvoiceFlow — Invoicing SaaS Starter Kit

Launch your own subscription invoicing SaaS in a weekend. Full source code,
production-ready auth, Stripe subscriptions, and a clean dark UI — deploy to
Vercel free and start charging customers.

**Live demo:** log in with `demo@invoiceflow.dev` / `demopass123`
(run `npm run db:seed` on your own deployment to create this account)

## What you get

- Complete, working invoicing product — not a tutorial
- Stripe subscriptions wired end-to-end (Checkout, Customer Portal, webhooks)
- Free/Pro plan gating you can change in one constant
- MIT license: use it for unlimited personal or client projects, modify freely, resell your hosted version

## Features

| Area | Details |
| --- | --- |
| Auth | Email/password signup & login, hashed with bcrypt, JWT session cookies (`jose`) |
| Invoices | Line-item editor, auto-numbering (`INV-2026-0001`), Draft → Sent → Paid lifecycle |
| Clients | Per-invoice client name/email, notes, due dates |
| Dashboard | Outstanding vs. collected totals, monthly usage, recent invoices |
| Billing | Stripe Checkout upgrade ($9/mo Pro), Customer Portal for cancel/manage, webhook plan sync |
| Plan limits | Free = 3 invoices/month (configurable), Pro = unlimited |
| UX | Dark UI, entrance animations, skeleton loading states, mobile card layouts, print/PDF invoices |
| Data | Prisma ORM — SQLite locally, Postgres in production |

## Tech stack

Next.js 16 (App Router + Server Actions) · TypeScript · Tailwind CSS v4 ·
Prisma 6 · PostgreSQL (Neon-ready) · Stripe · jose · bcryptjs

## Quickstart (local)

```bash
npm install          # runs prisma generate
cp .env.example .env # then edit values
npm run db:push      # creates local SQLite... or point DATABASE_URL at Postgres
npm run db:seed      # optional demo account
npm run dev          # http://localhost:3000
```

Works with zero Stripe keys — billing buttons show a friendly "not configured"
notice until you add them.

## Going live

1. **Database:** create a free Postgres at [neon.tech](https://neon.tech) and put the connection string in `DATABASE_URL` (pooled URL) and `DIRECT_URL` (non-pooled URL).
2. **Schema:** `npx prisma db push`
3. **Deploy:** push to GitHub → import in [Vercel](https://vercel.com) → add env vars from `.env.example`.
4. **Payments:** create a $9/mo recurring price in Stripe, set `STRIPE_SECRET_KEY` + `STRIPE_PRICE_ID`, and add a webhook endpoint at `/api/stripe/webhook` with events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`

## Make it yours

Everything buyers usually want to change lives in obvious places:

| Change | Where |
| --- | --- |
| Brand name / colors | `src/app/layout.tsx`, landing page (`src/app/page.tsx`), Tailwind classes (`emerald` accent throughout) |
| Price | `PRO_PRICE_USD` in `src/lib/format.ts` + your Stripe price |
| Free limit | `FREE_MONTHLY_INVOICE_LIMIT` in `src/lib/format.ts` |
| Currency | `formatMoney()` in `src/lib/format.ts` |
| Plans/features copy | Landing page pricing cards |

## Project structure

```
prisma/schema.prisma            User / Invoice / InvoiceItem models
scripts/seed.js                 Demo account seeder
src/lib/                        db client, auth helpers, stripe, formatting/constants
src/app/actions/                Server actions: auth, invoices, billing, profile
src/app/dashboard/              Overview, invoice list/new/detail, settings
src/app/api/stripe/webhook/     Subscription lifecycle sync
```

## FAQ

**Do I need Stripe to run it?** No — it runs fine without keys; billing features activate once configured.

**Can I use a different database?** Any Prisma-supported DB. Change one line in `prisma/schema.prisma`.

**Can my customers pay by card without me writing code?** Yes — that's what the included Checkout + Portal integration does.

**License?** MIT. Build a business on it, use it for client work, keep your revenue.

## Support

Issues and questions: open an issue on this repository.
