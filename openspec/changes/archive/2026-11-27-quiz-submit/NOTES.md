# Notes — quiz-submit

## Test concerns

`apps/web/src/lib/quiz/submit.test.ts` > `submitQuiz` > `invalid answers` expects

```ts
expect(result).toEqual({ ok: false, errors: { interests: "too_many" } });
```

but `submitQuiz` returns `{ ok: false, errors: { interests: "too_many", interestNotes: "invalid" } }` for that input.

Why: the test builds `input` by spreading `validInput` (which has `interestNotes: { coding: "  games  " }`) and overriding only `interests` to four items. `validateAnswers` (on main, `packages/shared/src/quiz.ts`, `openspec/specs/quiz/spec.md`) rejects the four-interest answer with `too_many`; because the interests answer is discarded, no interest is "chosen", so the note `coding` becomes "a note on an interest that was not chosen" and `validateAnswers` also reports `interestNotes: "invalid"`.

The change's design says submitQuiz returns `{ ok: false; errors }` **with the `validateAnswers` errors**, so the code returns both errors faithfully. The test's exact `toEqual` for only `{ interests: "too_many" }` is stricter than the scenario text ("the result has error `interests: too_many`") and contradicts the real `validateAnswers` output.

I did not work around it in the code (the design forbids dropping or reshaping validation errors, and `validateAnswers` is existing on-main behaviour outside this change). Options for the debugger:

- change the test to expect `{ interests: "too_many", interestNotes: "invalid" }`, or
- change the test's `input` so the note is not flagged (e.g. drop `interestNotes` from the four-interest input), which keeps the scenario's intent ("four interests → too_many").

## What changed

`apps/web/src/lib/quiz/submit.ts`: implemented `submitQuiz` — runs `validateAnswers`, returns its errors on invalid input, saves the normalised answers, then generates, mapping a failed save to `save_failed` (no generate) and a failed generate to `map_failed` (answers stay saved).

## Scenario verification

- successful submit, save fails, map fails: pass.
- invalid answers: blocked by the test concern above.
- `npm run typecheck` passes; `npm run check` is not green only because of that one test.

## Docs to update

None.

## Debugging

- Failure: `apps/web/src/lib/quiz/submit.test.ts` > `submitQuiz` > `invalid answers` (scenario "invalid answers").
- Root cause: the test built `input` by spreading `validInput` (which carries `interestNotes: { coding: "  games  " }`) and overriding only `interests` to four items. With four interests, `validateAnswers` discards the interests answer, so the leftover `coding` note is "a note on an interest not chosen" and it also reports `interestNotes: "invalid"`. The code returns the `validateAnswers` errors faithfully, exactly as `design.md` requires (`{ ok: false; errors }` with the validation errors), so the code is correct.
- Verdict: **test** (over-specified data). The scenario GIVEN is only "answers with four interests" and THEN names only `interests: too_many`; the note was incidental to the spread.
- Change: in the test's four-interest `input`, set `interestNotes: {}` so the result is exactly `{ ok: false, errors: { interests: "too_many" } }`. No code change.
- Result: `npx vitest run apps/web/src/lib/quiz/submit.test.ts` (4/4) and `npm run check` (typecheck + lint + 180 tests) pass.
