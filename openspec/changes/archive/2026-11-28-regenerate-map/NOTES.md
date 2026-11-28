# NOTES — regenerate-map (#161)

## Summary

Added a regenerate action and form so a student can build a fresh career map from
their saved quiz answers, within the existing daily map quota (decision 0003).

### What changed

- `apps/web/src/lib/actions/student.ts`
  - `regenerateMapAction(repo, locale, { generate })`: reads `repo.quizAnswers()`,
    returns `no_answers` when there are none, `unavailable` on a repository error,
    `map_failed` when `generate` throws, and `{ ok: true, redirect: "/career-map" }`
    on success. Answers are only read, never changed.
  - Extracted the `#25` generation wiring (map quota, model call, saveMap) into a
    private `mapDeps(repo)` helper and reused it in `submitQuizAction`, so the two
    actions share one flow. `regenerateMapDeps(repo)` exposes the real `generate`
    for the page to pass in.
- `apps/web/src/app/(app)/career-map/page.tsx`
  - A `regenerateMap` server action builds the repo + locale, calls
    `regenerateMapAction`, and redirects via `resultRedirect("/career-map", result)`.
  - The page renders a form with `careerMap.regenerate` and `careerMap.regenerateLimit`.
- `packages/shared/src/i18n.ts`
  - `careerMap.regenerate` and `careerMap.regenerateLimit` in English and Vietnamese.

### How each scenario is verified

- `regenerate`: `apps/web/src/lib/actions/regenerate.test.ts` asserts `generate`
  receives the saved answers and `vi`, and the result redirects to `/career-map`.
- `errors`: the same test asserts `no_answers` (generate not called), `unavailable`,
  and `map_failed` for the three failure repositories.
- The `i18n` test enforces both languages carry the new keys with non-empty values.
- `npm run check` (typecheck, lint, 311 tests) and `npm run build` both pass.

## Docs to update

None.
