Depends on: #77, #101
Touches: taster-views, packages/shared/src/i18n.ts

# Try a subject views

Implements #102.

## Why
Students pick a subject and try it in five minutes, with feedback and a nudge towards real activities.

## What changes
- `apps/web/src/components/taster-list.tsx`: `TasterList({ locale })`.
- `apps/web/src/components/taster-view.tsx`: `TasterView({ locale, id, answers?, checked? })`.
- New `try.*` keys in both languages.

## Out of scope
- Saving results, the page routes.
