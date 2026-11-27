Depends on: #30
Touches: public-pages, packages/shared/src/i18n.ts

# About, privacy and terms pages

Implements #137.

## Why
The landing page links to these pages, and students and parents need plain answers about data, AI and rules (decision 0002).

## What changes
- `apps/web/src/components/public-page.tsx`: `PublicPage({ locale, page })` for `about`, `privacy` and `terms`.
- Thin routes `apps/web/src/app/about/page.tsx`, `privacy/page.tsx`, `terms/page.tsx` (`?lang=vi`).
- New `about.*`, `privacy.*`, `terms.*` keys in both languages, our own wording.

## Out of scope
- Legal review, cookie banners (no ad trackers are used).
