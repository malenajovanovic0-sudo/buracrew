# Auth pages — folder rules

- **Visuals only. Never modify auth logic** — Supabase calls, form validation, redirects,
  session handling all stay byte-identical when restyling.
- App needs Supabase `.env` to render; without it verify with `tsc --noEmit`, and say
  explicitly that the change was type-checked but not previewed.
- Use the real BURA wordmark SVG from `src/marketing/assets` — never redraw it.
