# Notes

## Summary

Implemented the public about, privacy and terms pages.

- `packages/shared/src/i18n.ts`: added `about.*`, `privacy.*`, `terms.*` and `public.*` keys in English and Vietnamese (our own wording; contact email `hello@waypoint.example` as plain text; `public.updated` = `28/11/2026`).
- `apps/web/src/components/public-page.tsx`: `PublicPage({ locale, page })` renders the page title, the sections in design order (each a heading + paragraph from the dictionary), `public.updated`, and a link home (`/?lang=vi` kept for Vietnamese, `/` for English).
- Three thin routes: `apps/web/src/app/about/page.tsx`, `privacy/page.tsx`, `terms/page.tsx`, each resolving `?lang=vi` → `vi`, else `en`.

## Scenario verification

- **privacy in English** — `PublicPage locale="en" page="privacy"` renders section titles in order collect, use, who, ai, keep, rights, contact; body contains `Anthropic` (privacy.ai.body) and `Delete my account` (privacy.keep.body); page shows `public.updated` (`28/11/2026`); link href is `/`.
- **about and terms in Vietnamese** — each renders its Vietnamese `title` and the English title is absent from the markup.
- **dictionary keys** — every `about.`, `privacy.`, `terms.` and `public.` key added is non-empty in both `en` and `vi`.

## Checks

`npm run check` (typecheck + lint + 284 tests) and `npm run build` both pass.

## Test concerns

None.

## Docs to update

None.
