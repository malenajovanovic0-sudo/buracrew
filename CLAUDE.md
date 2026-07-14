# BuraCrew — project instructions

Crew/skipper ↔ charter matching platform, live at **buracrew.com**. Client is **Sofia** —
her structure, copy, and flows are canonical. We redesign the *look*; we never silently
change what she owns. If a change would alter structure/copy/flow, ask first.

Current work: 11-task redesign — **#1–#10 done, #11 pending** (transactional
"Confirm your email" redesign; she may do it in Canva). Full status in memory
(`project_redesign_status`), live URLs in memory (`reference_buracrew_urls`).

## Stack & running

- Vite + React + TypeScript + Tailwind + shadcn/ui + Radix. Supabase for auth/DB
  (`src/integrations/supabase/client.ts`, edge functions in `supabase/functions/`),
  @tanstack/react-query, framer-motion. Originally a Lovable project (`lovable-tagger`).
- `npm run dev` → port **8080** (vite.config.ts). Earlier sessions previewed on a custom
  :5180 — use whatever port vite prints.
- Extra builds: `vite.config.marketing.ts`, `vite.config.singlefile.ts`.
- **The main app won't render without a Supabase `.env`** — when it's missing, verify
  changes with `tsc` and the no-backend previews below.

## No-backend previews (use these)

- Marketing site: `/marketing-preview.html#/<route>` (HashRouter, no Supabase needed).
- Dashboards: `/bura-dashboard-final.html#charter/overview` or `#crew/overview`.
- Before editing any page, check the live URL first (buracrew.com/…) to see what's
  actually deployed.

## Design system (strict — do not drift)

- Palette: `--blue #093C80`, `--ocean #21738A`, `--signal #fff27d`, `--graphite #1a2025`,
  `--bg #f0f3f8`. Yellow glows use `rgba(255,242,125,…)`.
  ⚠️ Signal yellow is the soft pastel `#fff27d`, NOT `#FFD300` — the saturated one made
  the site look like IKEA. Exception: the nav Sign Up button is solid `#FFD300` by design.
- Font: DM Sans.
- Motion: ease-out fade-up + stagger, hover lifts, `prefers-reduced-motion` respected.
- Logo: real BURA wordmark SVG only (in `src/marketing/assets`) — never recreate it.

## Hard rules

- **Nav structure is Sofia's, exactly:** logo left; center Home | Charter Partners |
  How It Works; right Log In | Sign Up (logged out) / avatar (logged in).
  No "For charters", no "For crew", no phone number.
- **Never touch auth logic** when restyling `src/pages/auth/` or
  `src/components/auth/register/` — visuals only.
- **Dashboard HTML lives in two copies that must stay in sync:**
  `~/Desktop/bura-dashboard-final.html` (canonical for edits) and
  `public/bura-dashboard-final.html`. Edit Desktop, copy here.
- i18n is EN + HR, keys in `src/marketing/i18n.tsx` — every new string gets both languages.

## Where things live

- Marketing: `src/marketing/` — routes in `App.tsx`, nav in `StickyNav.tsx`,
  pages in `pages/` (note: `ForChartersPage`/`ForCrewPage` still exist as files but are
  removed from the nav — don't re-link them).
- Auth: `src/pages/auth/Login.tsx`; register flow in `src/components/auth/register/`
  (`PageLayout.tsx`, `AccountSelection.tsx`, `RegistrationForm.tsx`).
- Static previews in repo root (`marketing-preview.html`, `dashboard-charter.html`, …)
  and `public/`.

## Related

- Folder-level rules (read them when touching those subtrees):
  `src/marketing/CLAUDE.md`, `src/pages/auth/CLAUDE.md`, `src/components/auth/CLAUDE.md`.
- Global workflow rules + way of thinking: `~/.claude/CLAUDE.md`.
- Full website playbook: `~/.claude/skills/website-builder/` (auto-triggers on site work).
- Promo videos are a separate project: `~/remotion-local/buracrew-video`.
