# quiz-submit Specification

## Purpose
Validates, saves and turns a submitted quiz into a career map, reporting which step failed.

## Requirements

### Requirement: A valid submission is saved and mapped
`submitQuiz` SHALL save the normalised answers and then generate the map with them, returning the map and its source.

#### Scenario: successful submit
File: `apps/web/src/lib/quiz/submit.test.ts`
- **GIVEN** valid answers with interest note `coding: "  games  "` and fakes where `generate` returns a rules map
- **WHEN** `submitQuiz` is called with locale `vi`
- **THEN** `saveAnswers` received the note `games`, `generate` received the same answers and `vi`, and the result is ok with source `rules`

### Requirement: Invalid answers stop before saving
For answers that fail `validateAnswers`, `submitQuiz` SHALL return the field errors and SHALL not save or generate.

#### Scenario: invalid answers
File: `apps/web/src/lib/quiz/submit.test.ts`
- **GIVEN** answers with four interests
- **WHEN** `submitQuiz` is called
- **THEN** the result has error `interests: too_many` and neither fake was called

### Requirement: Each failing step has its own error
A failed save SHALL return `save_failed` without generating; a failed generation SHALL return `map_failed` after the answers were saved.

#### Scenario: save fails
File: `apps/web/src/lib/quiz/submit.test.ts`
- **GIVEN** valid answers and a `saveAnswers` that throws
- **WHEN** `submitQuiz` is called
- **THEN** the result is `save_failed` and `generate` was not called

#### Scenario: map fails
File: `apps/web/src/lib/quiz/submit.test.ts`
- **GIVEN** valid answers and a `generate` that throws
- **WHEN** `submitQuiz` is called
- **THEN** the result is `map_failed` and `saveAnswers` was called once
