Depends on: #5, #6, #25
Touches: quiz-submit

# Quiz submit flow

Implements #59.

## Why
Submitting the quiz validates the answers, saves them (a retake replaces them) and produces the career map in one step, with clear errors.

## What changes
- `apps/web/src/lib/quiz/submit.ts`: `submitQuiz(deps, input, locale)`.
- Tests with fakes in `apps/web/src/lib/quiz/submit.test.ts`.

## Out of scope
- The quiz page and the server action wiring (a later change), the chat.
