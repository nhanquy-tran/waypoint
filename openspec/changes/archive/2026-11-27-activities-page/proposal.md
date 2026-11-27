Depends on: #1, #11
Touches: activities-page, packages/shared/src/i18n.ts

# Activities page

Implements #63.

## Why
Students browse the catalogue, see which entries are examples, and track what they save, start and complete.

## What changes
- `apps/web/src/lib/activities/view.ts`: `filterActivities(activities, saved, tab, query)` and `activityAction(deps, action)`.
- `apps/web/src/components/activities-list.tsx`: `ActivitiesList({ locale, activities, saved, tab, query })`.
- New `activities.*` dictionary keys in both languages.

## Out of scope
- The page route and server actions wiring, partner activities, suggestions from the career map.
