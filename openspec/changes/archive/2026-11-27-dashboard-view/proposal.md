Depends on: #27, #28, #80
Touches: dashboard-view, packages/shared/src/i18n.ts

# Dashboard view

Implements #78.

## Why
The first page after sign-in: where the student stands and what to do next.

## What changes
- `apps/web/src/components/dashboard-view.tsx`: `DashboardView({ locale, name, state, counts })`.
- New `dashboard.*` keys in both languages.

## Out of scope
- Loading the data, the page route.
