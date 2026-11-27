Depends on: #146
Touches: quiz-navigation

# Quiz step navigation

Implements #155.

## Why
A new student sees question 1 with no way to move on, so the quiz cannot be completed. Each step needs to carry the answers so far to the next one, without client code.

## What changes
- `apps/web/src/lib/quiz/draft.ts`: `encodeDraft`, `decodeDraft`, `applyStep`, `nextStepFrom`.
- `apps/web/src/app/(app)/discover/page.tsx`: each question step is a GET form with the draft, the step and the choices; Back and Next buttons; the review step keeps the existing submit form.
- Tests in `apps/web/src/lib/quiz/draft.test.ts`.

## Out of scope
- Saving drafts in the database, the chat panel's sending.
