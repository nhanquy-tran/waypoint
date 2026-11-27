Depends on: #38, #39, #40, #102
Touches: linkup-view, packages/shared/src/i18n.ts

# LinkUp view

Implements #103.

## Why
Students find teammates: suggestions sorted by fit, their requests in and out, their own profile, and the other student's email only after an accepted request (decision 0002).

## What changes
- `apps/web/src/lib/linkup/suggestions.ts`: `rankSuggestions(me, peers, kind)`.
- `apps/web/src/components/linkup-view.tsx`: `LinkUpView(props)`.
- New `linkup.*` keys in both languages.

## Out of scope
- Loading data and the actions wiring, the page route.
