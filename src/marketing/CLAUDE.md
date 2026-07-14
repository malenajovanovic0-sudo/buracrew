# Marketing site — folder rules

- Nav structure is Sofia's, exactly: Home | Charter Partners | How It Works. Do not
  re-add `ForChartersPage`/`ForCrewPage` to nav or routes — the files exist but are retired.
- Every user-facing string goes through `i18n.tsx` with BOTH `en` and `hr` keys — no
  hardcoded text in components.
- Palette + motion rules are in the project CLAUDE.md — signal yellow is `#fff27d`
  (nav Sign Up button is the one allowed `#FFD300`).
- Preview without backend: `/marketing-preview.html#/<route>`. Check buracrew.com live
  before editing a page.
