Depends on: #58, #155
Touches: chat-panel

# Quiz chat panel sending

Implements #160.

## Why
The chat panel beside the quiz shows messages but cannot send them yet.

## What changes
- `apps/web/src/lib/quiz-chat/client.ts`: `buildChatRequest(state, message)` and `applyChatResponse(state, status, body)`.
- `apps/web/src/components/quiz-chat-panel.tsx`: a client component (`"use client"`) using those helpers with `fetch("/api/quiz-chat")`, used on the discover page.
- Tests in `apps/web/src/lib/quiz-chat/client.test.ts`.

## Out of scope
- Streaming, "add to my answers".
