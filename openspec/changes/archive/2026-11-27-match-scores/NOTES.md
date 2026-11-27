# Notes: match-scores

## What changed

- Implemented `matchScores(a, b)` in `packages/shared/src/match.ts` returning `{ similar, complementary }`, both integers 0–100.
  - `similar = Math.round(100 × (0.6 × jaccard(themes) + 0.4 × jaccard(interests)))`, with `jaccard` over de-duplicated sets (0 when both sets empty).
  - `complementary = Math.round(100 × (cover(a, b) + cover(b, a)) / 2)`, where `cover` is the share of one student's gap axes (value < 0.5) that the other reaches (≥ 0.5), 0 when there are no gaps. Missing axes count as 0.
- Exported `match.ts` from `packages/shared/src/index.ts`.

## How each scenario is verified

- Two different students → `matchScores(A, B)` and `matchScores(B, A)` both `{ similar: 43, complementary: 63 }` (symmetric).
- The same student twice → `{ similar: 100, complementary: 0 }`.
- Empty profiles → `{ similar: 0, complementary: 0 }`.

All three pass in `packages/shared/src/match.test.ts`; `npm run check` (typecheck + lint + 142 tests) and `npm run build` both pass.

## Test concerns

None.

## Docs to update

None.
