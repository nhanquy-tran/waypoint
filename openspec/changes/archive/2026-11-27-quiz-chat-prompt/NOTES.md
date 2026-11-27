# Notes: quiz-chat-prompt

## Summary

Implemented the quiz chat prompt in `packages/shared/src/chat-prompt.ts`:

- `buildQuizChatPrompt(input)` resolves the question via `QUESTIONS` (unknown id throws `RangeError`), normalizes locale (`vi` → `vi`, anything else → `en`), builds a system prompt containing the question label, all option labels in the requested locale and the rules (answer in the locale's language, at most 120 words, no picking answers, no asking for or repeating personal details), and returns messages as the last 10 non-empty history entries (trimmed, redacted, cut to 1000 chars) plus the new message.
- `redactPersonalData(text)` replaces email addresses and runs of 9+ digits (spaces, dots and dashes between digits allowed) with `[removed]`.
- Exported both from `packages/shared/src/index.ts`.

## Scenario verification

- **Vietnamese question context**: system contains the `team` question's Vietnamese label and its five option labels, `120` and `Vietnamese`; messages are only the user message. Verified by `chat-prompt.test.ts` → `Vietnamese question context`.
- **long history**: 14 entries (one blank) collapse to the last 10 non-empty, the 1500-char entry is cut to 1000, and the new message is last. Verified by `long history`.
- **email and phone number**: email and 10-digit phone (spaces/dots/dashes) become `[removed]`; 8-digit runs are untouched. Verified by `email and phone number`.
- **unknown question**: `favourite-food` throws `RangeError`. Verified by `unknown question`.

`npm run check` and `npm run build` both pass (126 tests).

## Test concerns

None.

## Docs to update

None.
