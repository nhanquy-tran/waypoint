# Notes: quiz-definition

## Summary

Implemented the six-question Discover quiz definition and answer validation in `packages/shared/src/quiz.ts`, exported from `packages/shared/src/index.ts`.

- `QUESTIONS`: `interests`, `strengths`, `team`, `style`, `values`, `goals` in order, with `kind` (`multi`/`single`), `min`/`max` pick limits, and English/Vietnamese labels for every question and option (option counts 12, 12, 5, 4, 8, 8).
- `QuizAnswers` type and `validateAnswers(input: unknown)` returning `{ ok: true, value }` or `{ ok: false, errors }`.
- Uses zod (`z.enum`) for option membership, mirroring `profile.ts`.
- Interest notes are optional (default `{}`), keys must be chosen interests, values are trimmed (≤ 200 chars) and empty notes are dropped.

## Scenario verification

- **Question order, option counts and labels** — `QUESTION` order and counts asserted; `coding` labelled `Technology & Coding`; no empty en/vi label.
- **Valid answers with a note** — returns `ok: true` with trimmed `interestNotes: { coding: "games" }` and empty `maths` note dropped.
- **Limits and unknown options** — 4 interests → `too_many`, duplicated strength → `duplicate`, `boss` team → `unknown_option`, missing style → `required`, empty values → `required`, no `goals` error.
- **Note on an unchosen interest** — returns `interestNotes: "invalid"`.
- **Input that is not an object** — every question reports `required`.

## Checks

- `npx vitest run packages/shared/src/quiz.test.ts` — 5/5 pass.
- `npm run check` — typecheck, lint and all 87 tests pass.
- `npm run build` — builds successfully.

## Docs to update

None (no database or product-surface changes; this is pure shared TypeScript).
