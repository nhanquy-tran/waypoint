Depends on: #7
Touches: career-map-output, packages/shared/src/index.ts

# Career map output validation

Implements #9.

## Why
The AI writes the career map as JSON. Nothing reaches the database or the page unless it has the exact shape; otherwise the rule-based map is used (decision 0003).

## What changes
- `packages/shared/src/career-map.ts`: `CareerMap` and `CareerTheme` types, `parseCareerMap(input: unknown)`.
- Export from `packages/shared/src/index.ts`.

## Out of scope
- Calling the model, the rule-based map, storage.
