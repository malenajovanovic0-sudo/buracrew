# BuraCrew

Marketplace connecting yacht charter companies with verified skippers and crew
(skippers, hostesses, chefs, deckhands). Live at **buracrew.com**.

## Stack

Vite + React + TypeScript + Tailwind + shadcn/ui + Radix. Supabase for auth/DB.
Originally built on Lovable.

```bash
npm install
npm run dev   # http://localhost:8080
```

The app needs a Supabase `.env` to fully render (see **Supabase** below) — without it,
use the no-backend previews.

## No-backend previews (open directly, no build/server needed)

- Marketing site: `marketing-preview.html#/` (open in a browser)
- Dashboard mockup: `public/bura-dashboard-final.html#charter/overview` or `#crew/overview`
  — **this is a static design mockup with fake data, not wired to Supabase.**

## What's in this repo

- **`src/marketing/`** — the full marketing site (Home, How It Works, Charter Partners,
  FAQ, nav, footer). Recently redesigned, including per-route SEO meta tags
  (`Seo.tsx`), OG/Twitter tags, and FAQPage/Organization JSON-LD.
- **`src/pages/auth/`** + **`src/components/auth/`** — Login, Register, Forgot Password,
  Confirm Email. Visuals were redesigned; **auth logic/flow was not touched.**
- **`public/`** — logos, images, OG share image, `robots.txt`, `sitemap.xml`, `llms.txt`.
  `login.html`, `register.html`, and `bura-dashboard-final.html` have `noindex` tags
  so they don't show up in Google.
- **`supabase/`** — edge functions (Stripe webhook, checkout, welcome email, etc.),
  unchanged from the original project.
- **`src/marketing/i18n.tsx`** — site copy in English and Croatian (the `hr` block is
  intentional, it's the Croatian translation, not leftover text).

## Supabase

The real database/auth backend is Sofia's existing Supabase project — this redesign
does not include a `.env` file (kept out of git on purpose). To run this locally
against the real backend you'll need, from Sofia:

- Supabase Project URL
- Supabase anon/public key
- Confirmation the project is EU-hosted and RLS policies are enabled

Once you have those, create a `.env` file (see `src/integrations/supabase/client.ts`
for the expected variable names) — do not commit it.

## Deployment

Currently deployed via Vercel. `buracrew.com` — confirm with Sofia/Malena who
controls DNS before changing anything there.

## Design system (don't drift from this)

- Palette: `--blue #093C80`, `--ocean #21738A`, `--signal #fff27d` (soft pastel yellow,
  not `#FFD300`), `--graphite #1a2025`, `--bg #f0f3f8`.
- Font: DM Sans.
- Nav structure and copy are Sofia's — this redesign only changed the look, not the
  structure/flows. If something needs to change structurally, ask first.
