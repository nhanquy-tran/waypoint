Depends on: #8, #137
Touches: inspiration, packages/shared/src/index.ts, packages/shared/src/i18n.ts

# Inspiration gallery

Implements #138.

## Why
"See how people in these fields actually live": a few real people per career theme, Vietnamese and international.

## What changes
- `packages/shared/src/inspiration.ts`: `PEOPLE` and `peopleForThemes(themeIds)`.
- `apps/web/src/components/inspiration-gallery.tsx`: `InspirationGallery({ locale, themeIds })`.
- New `inspo.*` keys in both languages.

## Out of scope
- Images, a page route, student suggestions of people.
