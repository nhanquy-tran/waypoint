# Design

## Data model
None.

## Contracts
- `toggleOption(question, current: string[], optionId)`: for a single question returns `[optionId]`; for a multi question removes the id when present, adds it at the end when there are fewer than `max` chosen, and returns `current` unchanged when already at `max`; unknown ids return `current`.
- `canContinue(question, current: string[])`: true when 1 to `max` known options are chosen (exactly 1 for single).
- `QuizView({ locale, step, answers, chat })`:
  - `step` is 0–5 for the questions in `QUESTIONS` order, or `"review"`;
  - on a question: the progress `quiz.progress` with `n/6`, the question label, its options as checkboxes (multi) or radio buttons (single) with the chosen ones checked, the limit hint for multi questions, for `interests` one note input per chosen interest (`note-<id>`, max 200), a back link (not on step 0) and a next button disabled unless `canContinue`;
  - on `"review"`: every question with the labels of the chosen options and the notes, an edit link per question, and a submit button `quiz.submit`;
  - the chat panel: `chat.messages` (`{ role; text }[]`) in order, an input named `message` (max 1000), and the privacy line `quiz.chatPrivacy`.

## Failure modes
None: pure render and pure helpers.

## Alternatives
All questions on one page: long on a phone; one at a time keeps each choice small.

## ADR impact
Follows decisions 0002 (privacy line) and 0005.
