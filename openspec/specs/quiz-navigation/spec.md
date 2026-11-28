# quiz-navigation Specification

## Purpose
Moves a student through the quiz one question at a time, carrying the answers so far in the URL.

## Requirements

### Requirement: Drafts survive the URL and tampering
`encodeDraft` and `decodeDraft` SHALL round-trip a valid draft, and `decodeDraft` SHALL clean unknown, duplicate, over-limit or unreadable input.

#### Scenario: round trip and cleaning
File: `apps/web/src/lib/quiz/draft.test.ts`
- **GIVEN** a draft with interests `coding`, `maths`, note `coding: "games"`, and team `build`
- **WHEN** it is encoded and decoded, and `decodeDraft` is also called with a draft holding interests `coding`, `coding`, `juggling`, `music`, `sport`, `design`, team `boss`, and with the string `%%%`
- **THEN** the first returns the same draft, the second returns interests `coding`, `music`, `sport` and no team, and the third returns `{}`

### Requirement: Each step updates its question and moves on only when complete
`applyStep` SHALL set the current question from the posted values, and `nextStepFrom` SHALL go forward only when the question is complete, go back from any step but the first, and reach `review` after the sixth question.

#### Scenario: answering and moving
File: `apps/web/src/lib/quiz/draft.test.ts`
- **GIVEN** an empty draft
- **WHEN** step 0 is applied with `coding` and note `note-coding = " games "` and `next`, then step 1 is applied with nothing and `next`, then `back` from step 1
- **THEN** the draft has interests `coding` with note `games`, the steps are 1, then 1 again, then 0

#### Scenario: last question to review
File: `apps/web/src/lib/quiz/draft.test.ts`
- **GIVEN** a draft with all six questions answered
- **WHEN** `nextStepFrom(5, "next", draft)` is called
- **THEN** it returns `review`
