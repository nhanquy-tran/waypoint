Depends on: #146, #159
Touches: regenerate-map

# Regenerate career map

Implements #161.

## Why
Students can ask for a fresh map from their saved answers, within the daily limit of three maps (decision 0003).

## What changes
- `apps/web/src/lib/actions/student.ts`: `regenerateMapAction(repo, locale, deps)`.
- A regenerate form on the career map page posting to that action, redirecting with `resultRedirect` (#146).
- Tests in `apps/web/src/lib/actions/regenerate.test.ts`.

## Out of scope
- Comparing old and new maps.
