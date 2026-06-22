# Atelier Dai — Fine Art Store

A high-end e‑commerce storefront for selling original paintings and limited‑edition
prints, with real Stripe checkout, order capture, inventory, and a studio admin for
fulfillment. Built to grow into reselling sourced works at a markup later on.

- **Frontend / Backend:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4
- **Database & storage:** Supabase (Postgres + Storage), Row Level Security
- **Payments:** Stripe Checkout (cards, Apple/Google Pay) + webhooks
- **Hosting target:** Vercel

---

## What it does

**Storefront**
- Cinematic home page, filterable shop (Originals / Editions / Collections)
- Product pages with image gallery, variant/size selection, specs
- Slide‑out cart + full cart page, persisted in the browser
- Originals are 1‑of‑1 (auto‑mark **Sold** when purchased); prints support sizes & quantities

**Checkout & fulfillment**
- `POST /api/checkout` re‑prices the cart from the database (never trusts the client),
  creates a pending order, then a Stripe Checkout Session with shipping collection
- `POST /api/stripe/webhook` finalizes the order on payment: saves customer + shipping
  address, marks it **paid**, decrements inventory, and flags sold‑out originals
- Order confirmation page with line items and totals

**Studio admin** (`/admin`, password‑protected)
- Orders dashboard with revenue / awaiting‑fulfillment stats
- Order detail with status, carrier, tracking number/URL, and notes
- Works manager: availability, featured, per‑variant price & inventory
- **Sourcing & resale** fields per product (supplier, cost, markup) — ready for the
  future "buy from another site, sell higher" workflow

---

## Quick start

> Requires **Node 20+** (an `.nvmrc` is included — run `nvm use`).

```bash
nvm use            # or ensure Node >= 20
npm install
cp .env.example .env.local   # then fill in the values below
npm run dev
```

Open http://localhost:3000 (storefront) and http://localhost:3000/admin (studio).

### Environment variables (`.env.local`)

| Variable | Where to get it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → API → publishable/anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → API → **service_role / secret** key (server‑only) |
| `STRIPE_SECRET_KEY` | Stripe → Developers → API keys |
| `STRIPE_WEBHOOK_SECRET` | from `stripe listen` (dev) or your webhook endpoint (prod) |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` in dev; your domain in prod |
| `ADMIN_PASSWORD` | any strong password for the `/admin` login |

The Supabase project (URL + publishable key) is already wired up in `.env.local`.
You only need to add the **service_role key**, the **Stripe keys**, and an **admin password**
to take live orders.

---

## Stripe setup (test mode)

1. Add `STRIPE_SECRET_KEY` (starts with `sk_test_...`) to `.env.local`.
2. Forward webhooks to your local server:
   ```bash
   stripe login
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```
   Copy the `whsec_...` it prints into `STRIPE_WEBHOOK_SECRET`, then restart `npm run dev`.
3. Buy something on the site and pay with test card `4242 4242 4242 4242` (any future
   expiry / CVC). The order will appear under `/admin`, inventory will decrement, and a
   sold‑out original will flip to **Sold**.

In production, create a webhook endpoint in the Stripe dashboard pointing at
`https://yourdomain.com/api/stripe/webhook` (event: `checkout.session.completed`) and use
its signing secret. Optional: enable **Stripe Tax** for automatic tax.

---

## Database

Schema and sample data already live in your Supabase project. They're also versioned here:

- `supabase/migrations/0001_init.sql` — tables, enums, RLS policies, storage bucket
- `supabase/seed.sql` — collections, products, variants

To recreate on a fresh project, run both files in the Supabase SQL editor (migration first).

**Security model:** RLS is on for every table. The public/anon key can only read live
products, variants, and collections. Orders are completely locked to the public; only the
server (service_role key) reads/writes them, which is why the admin and webhooks need
`SUPABASE_SERVICE_ROLE_KEY`.

---

## Deploying to Vercel

1. Push this repo to GitHub and import it in Vercel.
2. Add every variable from `.env.local` to the Vercel project (set `NEXT_PUBLIC_SITE_URL`
   to your real domain).
3. Add a Stripe webhook endpoint for the deployed URL and put its secret in
   `STRIPE_WEBHOOK_SECRET`.
4. Deploy. Product images load from Unsplash and Supabase Storage (already allow‑listed in
   `next.config.ts`).

---

## Roadmap: reselling sourced works at a markup

The data model is already prepared. Every product has:

- `source` = `own | supplier`
- `supplier_name`, `supplier_url`, `supplier_cost`
- `markup_type` (`percent` | `fixed`) and `markup_value`

`src/lib/pricing.ts` centralizes the markup math (`suggestedResalePrice`, `productMargin`).
To add automated reselling later you can:

1. Build an importer that reads a supplier product (URL/API) and creates a `supplier` product.
2. Compute the price with `suggestedResalePrice(cost, type, value)`.
3. Optionally place the supplier order from the Stripe webhook after payment clears.

For now, you can manually add a sourced product in `/admin`, set its cost/markup, and the
margin is tracked for you.

---

## Project structure

```
src/
  app/
    page.tsx                  home
    shop/                     listing + [slug] product page
    cart/                     cart page
    checkout/success/         confirmation
    api/checkout/             create Stripe session (server‑authoritative pricing)
    api/stripe/webhook/       finalize order, inventory, shipping
    admin/                    password‑gated studio (orders, fulfillment, works)
  components/                 cart, layout, shop, admin UI
  lib/                        supabase clients, db access, stripe, pricing, formatting
  proxy.ts                    protects /admin routes
supabase/                     migrations + seed
```
