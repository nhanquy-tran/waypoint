# Design

## Data model
None new; `saveAnswers` will upsert `quiz_responses` (#6) and `generate` is `generateCareerMap` (#25).

## Contracts
- `type Deps = { saveAnswers(answers: QuizAnswers): Promise<void>; generate(answers: QuizAnswers, locale: "en" | "vi"): Promise<{ source: "ai" | "rules"; map: CareerMap }> }`.
- `submitQuiz(deps, input: unknown, locale)` returns one of:
  - `{ ok: false; errors }` with the `validateAnswers` errors (nothing saved, no map);
  - `{ ok: false; error: "save_failed" }` when `saveAnswers` throws (no map generated);
  - `{ ok: false; error: "map_failed" }` when `generate` throws (answers stay saved; the page offers a retry);
  - `{ ok: true; source; map }`.
- The validated, normalised answers (not the raw input) are what is saved and sent to `generate`.

## Failure modes
Each step's failure is reported with its own code; no step runs after a failed one.

## Alternatives
Generating the map before saving: a failed save would leave a map without answers.

## ADR impact
Follows decision 0003.
