# Design

## Data model
None. Pure TypeScript in packages/shared; nothing is stored.

## Contracts
- `CAMPUSES = ["Central Park", "Times City", "Grand Park", "Ocean Park", "Smart City", "Star City", "Metropolis", "Other"] as const` (stored as these strings).
- Input fields: `displayName`, `campus`, `grade`, `language`. Use zod (already a dependency).
- Result: `{ ok: true, value: { displayName, campus, grade, language } }` or `{ ok: false, errors: Partial<Record<"displayName" | "campus" | "grade" | "language", "required" | "too_long" | "invalid">> }`, one code per failing field.
- `displayName` is trimmed: empty after trimming is `required`, over 80 characters is `too_long`. `grade` must be an integer 6–12 (a numeric string such as `"10"` is accepted and converted); anything else `invalid`, missing `required`. `campus` and `language` (`en`, `vi`) outside their lists are `invalid`, missing `required`.

## Failure modes
None: pure functions with no external calls; invalid input returns a result, never throws.

## Alternatives
An i18n or form library: more than the app needs; zod is already a dependency.

## ADR impact
Follows decision 0005.
