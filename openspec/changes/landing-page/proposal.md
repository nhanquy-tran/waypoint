Depends on: #1
Touches: landing, packages/shared/src/i18n.ts, apps/web/src/app/page.tsx

# Landing page

Implements #30.

## Why
The public front door: what the app does, how it works, and a way to start, in English and Vietnamese.

## What changes
- `apps/web/src/components/landing.tsx`: `Landing({ locale })` built from the shared dictionary.
- New dictionary keys under `landing.*` and `footer.*` in both languages.
- `apps/web/src/app/page.tsx` renders `Landing` with the locale from `?lang=` (`vi` or else `en`).

## Out of scope
- About, privacy and terms pages, sign-in, styling beyond plain CSS.
