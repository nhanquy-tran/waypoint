# Notes — achievements

## Summary

Implemented the pure achievement rules in `packages/shared/src/achievements.ts` and exported them from `packages/shared/src/index.ts`.

- `ACHIEVEMENTS`: six entries in catalogue order (`first-quiz`, `map-explorer`, `saver`, `finisher`, `reflector`, `deep-thinker`), each with an English and Vietnamese name.
- `unlockedAchievements(counts)`: normalises each count (missing, negative or non-integer → 0) and returns unlocked ids in `ACHIEVEMENTS` order.

## How each scenario is verified

- **a new student** — all counts 0 → `[]` (test passes).
- **an active student** — quizzes 1, mapsViewed 2, saved 3, completed 0, reflections 5 → `first-quiz`, `map-explorer`, `saver`, `reflector`, `deep-thinker` (completed 0 unlocks nothing; reflections 5 unlocks both `reflector` and `deep-thinker`).
- **bad counts are zero** — quizzes -1, reflections 4.5 → `[]` (negative and fractional treated as 0).
- **names** — six entries; `reflector.name.en === "Reflector"`; every name non-empty in both languages.

## Docs to update

None.

## Test concerns

None.
