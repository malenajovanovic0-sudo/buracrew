# Auth components (register flow) — folder rules

- Same rule as `src/pages/auth/`: **visuals only, auth logic untouchable** — props,
  handlers, and Supabase calls in `register/` stay byte-identical when restyling.
- Layout pieces: `register/PageLayout.tsx` (navy brand band), `AccountSelection.tsx`
  (role cards), `RegistrationForm.tsx` (role-accent card). Keep role accents consistent
  with the project palette.
