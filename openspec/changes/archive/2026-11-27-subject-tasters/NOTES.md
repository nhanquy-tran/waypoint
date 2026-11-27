# Notes: subject-tasters

## What changed

- Implemented `packages/shared/src/tasters.ts`: the `TASTERS` catalogue (12 tasters, one per quiz interest id, in quiz order) and `checkTaster(id, answers)`.
- Exported it from `packages/shared/src/index.ts` (`export * from "./tasters"`).

The types were already stubbed in the committed test commit; I filled in the content and the checker.

## How each scenario is verified

- **catalogue shape** — the test compares `TASTERS` ids to the quiz `interests` options and asserts every taster has 3 questions, at least one choice question, a valid choice answer among its options, order answers that are permutations of their items, at least three tasters with an order question, English reads of 400–1200 characters, and non-empty text in both languages. Passes (8 tasters include an order question).
- **all correct** — `checkTaster("coding", <its own answer keys>)` returns score 3 of 3 with every result correct. Passes.
- **wrong order, missing and wrong shape** — the first taster with an order question (`maths`) checked with its order answer reversed, a choice question answered as an array, and one question omitted returns score 0 with all three results incorrect. Passes.
- **unknown taster** — `checkTaster("cooking", {})` throws `RangeError`. Passes.

`npm run check` (typecheck + lint + 146 unit tests) and `npm run build` both pass.

## Docs to update

None — the taster page, result saving and follow-up are out of scope for this change.
