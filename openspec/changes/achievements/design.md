# Design

## Data model
None. Achievements are computed from counts the pages already read; nothing is stored.

## Contracts
- `counts = { quizzes: number; mapsViewed: number; saved: number; completed: number; reflections: number }`; a missing, negative or non-integer count counts as 0.
- `ACHIEVEMENTS` in this order, with `name: { en, vi }`:

| id | unlocked when | en |
|---|---|---|
| `first-quiz` | quizzes ≥ 1 | First steps |
| `map-explorer` | mapsViewed ≥ 1 | Map explorer |
| `saver` | saved ≥ 1 | On my path |
| `finisher` | completed ≥ 1 | Finisher |
| `reflector` | reflections ≥ 1 | Reflector |
| `deep-thinker` | reflections ≥ 5 | Deep thinker |

- `unlockedAchievements(counts): string[]` returns the unlocked ids in table order.

## Failure modes
None: no external calls; bad counts are treated as 0.

## Alternatives
Storing unlocks: needs a table and backfill; computing is enough while there are few rules.

## ADR impact
None.
