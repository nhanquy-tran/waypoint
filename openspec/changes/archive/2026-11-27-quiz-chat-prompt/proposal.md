Depends on: #5
Touches: quiz-chat, packages/shared/src/index.ts

# Quiz chat prompt

Implements #26.

## Why
The AI helper beside each quiz question needs a bounded, safe prompt: the question in the student's language, a short history, and no personal data (decision 0002, 0003).

## What changes
- `packages/shared/src/chat-prompt.ts`: `buildQuizChatPrompt(input)` and `redactPersonalData(text)`.
- Export from `packages/shared/src/index.ts`.

## Out of scope
- Calling the model, the chat UI, "add to my answers".
