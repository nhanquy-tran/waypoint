Depends on: #4, #26, #57
Touches: quiz-chat-api

# Quiz chat API

Implements #58.

## Why
Students ask the AI helper about a quiz question. Each message uses the daily quota (decision 0003); failures never show an error page.

## What changes
- `apps/web/src/lib/quiz-chat/handle.ts`: `handleQuizChat(deps, body, locale)`.
- `apps/web/src/app/api/quiz-chat/route.ts`: thin POST handler wiring Supabase and the Claude adapter into the deps.
- Tests with fakes in `apps/web/src/lib/quiz-chat/handle.test.ts`.

## Out of scope
- The chat UI, "add to my answers".
