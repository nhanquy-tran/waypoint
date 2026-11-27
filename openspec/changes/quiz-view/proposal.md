Depends on: #5, #100
Touches: quiz-view, packages/shared/src/i18n.ts

# Quiz view

Implements #101.

## Why
The Discover quiz page: one question at a time, a review step, and the AI helper beside it.

## What changes
- `apps/web/src/lib/quiz/steps.ts`: `toggleOption`, `canContinue`.
- `apps/web/src/components/quiz-view.tsx`: `QuizView({ locale, step, answers, chat })`.
- New `quiz.*` keys in both languages.

## Out of scope
- Client-side interactivity wiring and the page route (the view is rendered from props), sending chat messages.
