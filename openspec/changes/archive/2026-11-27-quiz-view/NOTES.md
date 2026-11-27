# Notes — quiz-view

## Summary

Implemented the Discover quiz view and its pure helpers.

- `apps/web/src/lib/quiz/steps.ts`: `toggleOption` (single → replace; multi → toggle up to `max`; unknown ids ignored) and `canContinue` (1 to `max` known choices, counting unique known ids).
- `apps/web/src/components/quiz-view.tsx`: `QuizView({ locale, step, answers, chat })` renders a question step (progress, options as checkboxes/radios, limit hint for multi, one note input per chosen interest, back link from step 1, disabled next unless complete) or the review step (every question with chosen labels and notes, edit link per question, submit button), plus the chat panel on every step (messages in order, `message` input max 1000, privacy line).
- Added `quiz.progress`, `quiz.next`, `quiz.back`, `quiz.edit`, `quiz.submit`, `quiz.chatPrivacy`, `quiz.multiHint` to both EN and VI dictionaries.

## How each scenario is verified

- **Choosing options respects the limits** (`steps.test.ts`): at `max` a new option leaves the list unchanged, toggling a present id removes it, a single question replaces its answer, and `canContinue` is true for 3/2/1 known choices and false for empty.
- **A question step shows options, progress and notes** (`quiz-view.test.tsx`): Vietnamese step 0 renders `1/6`, the coded label, 12 checkboxes with exactly one checked, `note-coding`, and no back link; English step 2 renders 5 radios, a disabled next button and a back link.
- **The review step lists every answer and the chat panel is shown** (`quiz-view.test.tsx`): English review renders `Technology & Coding` and the note `games`, the `quiz.submit` label, both chat messages in order, `quiz.chatPrivacy`, and a `message` input.

## Test concerns

None.

## Docs to update

None.
