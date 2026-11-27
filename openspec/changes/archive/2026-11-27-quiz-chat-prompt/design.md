# Design

## Data model
None. Pure TypeScript.

## Contracts
- `buildQuizChatPrompt({ questionId, locale, history, message }): { system: string; messages: { role: "user" | "assistant"; content: string }[] }`.
  - `questionId` from `QUESTIONS` (#5); unknown id throws `RangeError` (a programming error, not user input).
  - `locale` `"en" | "vi"`, anything else `"en"`.
  - `system` contains the question label and every option label in the locale, and the rules: help the student understand the question and themselves, answer in the locale's language, at most 120 words, do not pick answers for them, do not ask for or repeat personal details.
  - `messages`: the last 10 entries of `history` (dropping entries that are empty after trimming), then `{ role: "user", content: message }`. Every content is trimmed, redacted and cut to 1000 characters.
- `redactPersonalData(text)`: replaces email addresses and any run of 9 or more digits (spaces, dots and dashes between digits allowed) with `[removed]`.

## Failure modes
None: no external calls.

## Alternatives
Sending the whole chat: grows cost without bound; 10 turns is enough for one question.

## ADR impact
Follows decisions 0002 and 0003.
