Depends on: none
Touches: i18n, packages/shared/src/index.ts

# Bilingual dictionary

Implements #1.

## Why
Every screen is in English and Vietnamese (decision 0005). One typed dictionary keeps both languages complete.

## What changes
- `packages/shared/src/i18n.ts`: `LOCALES`, `Locale`, `isLocale`, `messages` (en and vi with the same keys), `t(locale, key)`.
- Seed keys for navigation, landing and settings.
- Export from `packages/shared/src/index.ts`.

## Out of scope
- Pages that use it, plurals, dates.
