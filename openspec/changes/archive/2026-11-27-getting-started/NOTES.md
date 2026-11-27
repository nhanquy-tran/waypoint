# Notes

## Summary

Implemented the getting-started checklist in `packages/shared/src/checklist.ts` and exported it from `packages/shared/src/index.ts`.

- `STEPS`: the five steps in order (`sign-in`, `profile`, `quiz`, `career-map`, `save-activity`), each with a non-empty `{ en, vi }` label.
- `gettingStarted(state)`: maps each step to its own state flag (`signedIn`, `profileComplete`, `quizDone`, `mapViewed`, `activitySaved`), returns `steps` with done flags, `doneCount`, `total: 5`, and `next` as the first undone step (or `null` when all done). No inference between steps.

## How each scenario is verified

- *just signed in* — `packages/shared/src/checklist.test.ts` asserts `doneCount` 1, `total` 5, `next` `profile`.
- *steps done out of order* — asserts `doneCount` 3, `next` `profile`, `quiz` done while `career-map` not.
- *all done* — asserts `doneCount` 5 and `next` null.
- *labels* — asserts the five ids in order and no empty en/vi label.

`npm run check` and `npm run build` both pass.

## Docs to update

None.
