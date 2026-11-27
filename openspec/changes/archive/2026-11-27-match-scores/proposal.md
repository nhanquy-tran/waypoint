Depends on: #7
Touches: match-scores, packages/shared/src/index.ts

# LinkUp match scores

Implements #40.

## Why
LinkUp suggests peers in two lists: similar themes and complementary strengths. A pure score keeps the ordering consistent and testable.

## What changes
- `packages/shared/src/match.ts`: `matchScores(a, b)`.
- Export from `packages/shared/src/index.ts`.

## Out of scope
- Reading profiles, the LinkUp page.
