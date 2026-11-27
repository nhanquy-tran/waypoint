# Design

## Data model
None. Pure TypeScript.

## Contracts
- Input per student: `{ themes: string[]; interests: string[]; shape: Record<Axis, number> }` (theme ids from the career map, quiz interest ids, `studentShape` from #7). Duplicates in lists are ignored; a missing axis counts as 0.
- `jaccard(x, y)` = |x ∩ y| / |x ∪ y|, and 0 when both are empty.
- `similar = round(100 × (0.6 × jaccard(themes) + 0.4 × jaccard(interests)))`.
- Gaps of a student: axes with value below 0.5. `cover(a, b)` = share of a's gaps where b's value is at least 0.5, or 0 when a has no gaps.
- `complementary = round(100 × (cover(a, b) + cover(b, a)) / 2)`.
- `round` is `Math.round`. `matchScores(a, b): { similar: number; complementary: number }`, both integers 0–100, symmetric in a and b.

## Failure modes
None: no external calls.

## Alternatives
Embeddings or AI matching: cost and opacity for 20 students per class; a transparent score is enough.

## ADR impact
None.
