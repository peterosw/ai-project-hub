# Simple Budget Tracker

A personal budget tracker that runs as a responsive web app and installs on an
iPhone home screen as a PWA. Set **daily, weekly, monthly, and yearly budget
targets** (overall or per category), record expenses in seconds, and see spend
vs. budget at a glance. Set a target for just one period and the others are
estimated automatically pro-rata (e.g. a weekly target implies daily, monthly,
and yearly figures); an explicit target for a period always overrides the
estimate. All data lives in a central Postgres database, so the same records
appear on every device.

## Features

- **Dashboard** — period selector (daily / weekly / monthly / yearly), budget vs. actual
  with progress bar, remaining amount, top categories, recent expenses.
- **Quick add** — amount, date, category, optional note; mobile-first form.
- **Expense history** — search notes, filter by date range and category, edit
  and delete entries.
- **Categories** — starter set (Savings, Utilities, Debt repayment, School
  fees, AI tools, Groceries, Transport, Entertainment, Miscellaneous) plus
  create, rename, recolor, archive, and delete.
- **Budget targets** — one target per period and scope; overall or
  per-category.
- **Accounts** — email/password sign-in (bcrypt-hashed), JWT sessions, every
  server action re-checks authorization.

## Stack

- [Next.js 16](https://nextjs.org) App Router (Turbopack, server actions,
  `proxy.ts` route protection)
- [Prisma 7](https://www.prisma.io) with the `pg` driver adapter on PostgreSQL
- [NextAuth v5](https://authjs.dev) credentials provider
- Tailwind CSS 4

## Getting started

1. Start Postgres (or `docker compose up db`) and set `DATABASE_URL` and
   `AUTH_SECRET` in `.env`:

   ```env
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/budget_tracker?schema=public"
   AUTH_SECRET="generate-with: openssl rand -base64 32"
   ```

2. Install, migrate, seed, run:

   ```bash
   npm install
   npx prisma migrate deploy
   npx prisma generate
   npm run seed   # optional demo user: demo@example.com / demo-password
   npm run dev
   ```

3. Open <http://localhost:3000>, sign up, and start tracking.

Money is stored as integer cents. Display currency defaults to USD; set
`NEXT_PUBLIC_CURRENCY` (e.g. `KES`, `GBP`) to change it.

## iPhone

The app ships a web manifest and Apple web-app metadata: open the site in
Safari → Share → **Add to Home Screen** to get a standalone, full-screen app.
The same backend serves web and phone, so data stays in sync.

## Deployment

`next.config.ts` uses `output: "standalone"`; the included `Dockerfile` and
`fly.toml` build a production image. `docker compose up --build` runs app + db
together — the app container waits for Postgres and applies pending migrations
automatically on startup. For other hosts, run `npx prisma migrate deploy`
against the production database before first boot (or keep the built-in
startup migration).
