Depends on: #5
Touches: subject-tasters, packages/shared/src/index.ts

# Subject tasters

Implements #77.

## Why
"Try it, not just read about it": a five-minute taste of each subject, ungraded in spirit but with instant feedback.

## What changes
- `packages/shared/src/tasters.ts`: `TASTERS` (12, one per quiz interest) and `checkTaster(id, answers)`.
- Export from `packages/shared/src/index.ts`.

## Out of scope
- The taster page, saving results, the "how did this feel" follow-up.
