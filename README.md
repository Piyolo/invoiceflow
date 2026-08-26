# InvoiceFlow — Invoicing SaaS

A production-ready invoicing SaaS you can deploy and start charging for today.
Freelancers create invoices, track Draft → Sent → Paid, and upgrade to **Pro ($9/mo)**
via Stripe Checkout when they outgrow the free tier.

## Stack

- **Next.js 16** (App Router, Server Actions) + TypeScript
- **Tailwind CSS v4** (dark UI)
- **Prisma 6 + SQLite** locally — swap to Postgres in one line for production
- **Auth**: email/password (bcrypt + JWT session cookie via `jose`)
- **Stripe**: Checkout, Customer Portal, webhooks

```
Free plan: 3 invoices / month          Pro plan ($9/mo): unlimited
```

## Quick start (2 minutes)

```bash
npm install        # also runs `prisma generate`
npm run db:push    # creates prisma/dev.db from the schema
npm run dev        # http://localhost:3000
```

Sign up at `/signup`, create invoices at `/dashboard/invoices/new`.
Billing buttons work but show a "not configured" notice until you add Stripe keys.

## Enabling payments (Stripe)

1. Create a [Stripe account](https://dashboard.stripe.com) → get your secret key.
2. Create a product **InvoiceFlow Pro**, price **$9/month recurring** → copy its Price ID (`price_...`).
3. Fill `.env`:

```env
STRIPE_SECRET_KEY="sk_live_..."     # or sk_test_... while testing
STRIPE_PRICE_ID="price_..."
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
AUTH_SECRET="$(openssl rand -base64 32)"   # any long random string
```

4. Test locally with the Stripe CLI:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
# copy the printed whsec_... into STRIPE_WEBHOOK_SECRET
```

5. In Stripe Dashboard → **Settings → Billing → Customer portal**, click enable
   (this powers the "Manage billing" button).

That's it — upgrades/downgrades/cancellations sync to the user's plan automatically.

## Deploying (Vercel, free to start)

1. Push this folder to GitHub, import into Vercel.
2. Use a hosted Postgres (Supabase/Neon free tiers) and change the datasource:

```prisma
datasource db {
  provider = "postgres"   // was "sqlite"
  url      = env("DATABASE_URL")
}
```

3. Add all `.env` values as Vercel environment variables, run `npx prisma db push`
   against the production DB once, then deploy.
4. Add a webhook endpoint in Stripe Dashboard:
   `https://yourdomain.com/api/stripe/webhook` with events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   Copy the signing secret into `STRIPE_WEBHOOK_SECRET`.

## Getting your first paying customers

- Post a launch on X/Reddit (r/freelance, r/smallbusiness), Indie Hackers, Hacker News "Show HN".
- Offer it to 5 freelancer friends free for a month in exchange for testimonials.
- The landing page converts on "get paid faster" — send traffic there, not to `/signup`.

## Project layout

```
prisma/schema.prisma            # User / Invoice / InvoiceItem
src/lib/                        # db, auth (JWT sessions), stripe, formatting
src/app/actions/                # server actions: auth, invoices, billing
src/app/dashboard/              # overview, invoice list/new/detail, settings
src/app/api/stripe/webhook/     # subscription lifecycle sync
```

## Scripts

| Command           | What it does                    |
| ----------------- | ------------------------------- |
| `npm run dev`     | Dev server                      |
| `npm run build`   | Production build                |
| `npm run start`   | Run production build            |
| `npm run db:push` | Sync schema to database         |
| `npm run db:studio` | Browse data in Prisma Studio  |
