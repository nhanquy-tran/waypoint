# Notes — landing-page (#30)

## Summary

Implemented the public landing page:

- `apps/web/src/components/landing.tsx`: `Landing({ locale })` renders the hero (headline, subhead, get-started link to `/login`), four features, four ordered how-it-works steps, and footer links (`/about`, `/privacy`, `/terms`, and a language switch link). Every string comes from `t(locale, key)`, and the root `<main>` carries `lang={locale}`.
- `packages/shared/src/i18n.ts`: added `landing.subhead`, `landing.feature1..4.title/.text`, `landing.step1..4.title/.text`, and `footer.about/privacy/terms/language` in English and Vietnamese. `landing.headline` and `landing.getStarted` were already seeded.
- `apps/web/src/app/page.tsx`: now an async server component that reads `?lang=` from `searchParams` (a `Promise` in Next 16) and renders `Landing` with `vi` or `en`.

## Verification

- `npx vitest run apps/web/src/components/landing.test.tsx` — 3/3 pass.
- `npm run check` — typecheck, lint, and 73 unit tests pass.
- `npm run build` — builds successfully (route `/` is dynamic, as expected from reading `searchParams`).

## Test concerns

None.
