Depends on: none
Touches: quiz, packages/shared/src/index.ts

# Quiz definition and answer validation

Implements #5.

## Why
The quiz page, the career map and the database all need the same six questions and the same rules for a complete set of answers.

## What changes
- `packages/shared/src/quiz.ts`: `QUESTIONS` (ids, kind, limits, options with EN/VI labels), `QuizAnswers` type, `validateAnswers(input: unknown)`.
- Export from `packages/shared/src/index.ts`.

## Out of scope
- The quiz page, storage, the AI chat beside the quiz.
