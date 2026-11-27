# Notes: career-map-validation

## What changed
- Added `packages/shared/src/career-map.ts` with `CareerMap` and `CareerTheme` types and `parseCareerMap(input: unknown)`.
- Exported it from `packages/shared/src/index.ts`.

`parseCareerMap` uses zod (`z.string().trim()`, `.min`/`.max`, `z.enum(AXES)`, `.length(3)`) for field/limit validation, and plain TypeScript for the cross-field checks (ranks are 1/2/3 exactly once, distinct ids) and the rank sort. Any failure returns `{ ok: false, error }` where `error` is the first zod issue path (or `(input)` for non-object input) plus the message; it never throws.

## How each scenario is verified
- **Valid map out of order with an extra key** — the test passes a `model` key and themes ordered 3,1,2; zod strips the unknown key and the code sorts themes to 1,2,3 and trims the summary.
- **Wrong number of themes** — `z.array(themeSchema).length(3)` fails with path `themes`, so the error contains `themes`.
- **Duplicate rank / bad id / unknown axis** — duplicate rank caught by the `Set` size check; `Data Science` fails the kebab-case regex; `Musical` fails `z.enum(AXES)`.
- **Limits on lists and text** — seven subjects exceeds `.max(6)`; whitespace-only `why` fails `.trim().min(1)`; 61-char soft skill exceeds `.max(60)`.
- **Not JSON-like input** — `null`, `"map"` and `[]` all fail the object schema and return `ok: false`.

## Test concerns
None.

## Docs to update
None.
