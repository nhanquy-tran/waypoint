# Notes: chat-panel (#160)

## Summary

Implemented quiz chat panel sending:

- `apps/web/src/lib/quiz-chat/client.ts` — `buildChatRequest` and `applyChatResponse` per the design contracts (trim/refuse, last-10 history, append reply, quota/error/fallback notices, `sending` always cleared).
- `apps/web/src/components/quiz-chat-panel.tsx` — a `"use client"` component that keeps `ChatState` in `useState`, POSTs to `/api/quiz-chat` via `fetch`, and maps the response onto the state. It shows messages, an input (`name="message"`, `maxLength` 1000) with a send button disabled while sending, the notice text, and the privacy line.
- `apps/web/src/components/quiz-view.tsx` — renders `QuizChatPanel` on question steps (tied to the current question id) and keeps the read-only `ChatPanel` on the review step, where there is no single question to chat about.
- `packages/shared/src/i18n.ts` — added `quiz.chat.send`, `quiz.chat.quota`, `quiz.chat.error`, `quiz.chat.fallback` in English and Vietnamese.

## How each scenario is verified

- **building requests** (`client.test.ts`): trimmed message, question id, last-10 history, 13-message next state with `sending` true; blank, over-1000 and while-sending all return `null`.
- **reply, fallback, quota and failure** (`client.test.ts`): 200 appends the reply (notice null), 200 with `fallback: true` appends it with notice `fallback`, 429 gives `quota`, status 0 gives `error`; the student's message stays and `sending` is false in every case.

Both scenarios pass under `npx vitest run apps/web/src/lib/quiz-chat/client.test.ts`.

## Test concerns

`apps/web/src/lib/quiz-chat/client.test.ts` line 12 does not typecheck:

```ts
role: (i % 2 === 0 ? "user" : "assistant") as const,
```

`tsc --noEmit` rejects this with **TS1355** — a `const` assertion can only be applied to an enum-member reference or a string/number/boolean/array/object literal, not a conditional expression. This is in the committed test file (test-writer's output), not the production code; `npm run check` fails at the typecheck step for this reason alone. The likely intent is `as "user" | "assistant"` (or typing the `Array.from` callback return), which the test writer should apply. No production code change can satisfy this, so the debugger must decide.

## Docs to update

None.

## Debugging

- **Failure**: `npm run check` fails at typecheck — `apps/web/src/lib/quiz-chat/client.test.ts(12,13): error TS1355: A 'const' assertions can only be applied to references to enum members, or string, number, boolean, array, or object literals.`
- **Root cause**: the test writer applied `as const` to `(i % 2 === 0 ? "user" : "assistant")`, a conditional expression. TS1355 forbids `as const` on anything that is not a literal (string/number/boolean/array/object) or an enum-member reference. The intent was to narrow `role` to the literal union `"user" | "assistant"` so the array satisfies `ChatMessage` (`{ role: "user" | "assistant"; text: string }` in `client.ts`). Without narrowing, the conditional widens to `string` and would not assign to `ChatState.messages`.
- **Evidence**: the test passes at runtime under vitest (types are stripped) — 2/2 in `green.log` — so the test data and assertions match the spec scenario ("12 earlier messages" with alternating roles). Production `client.ts` is correct. The only defect is the invalid type annotation in the test file.
- **Verdict**: test — the test's type annotation was wrong, not its data or assertions and not the code.
- **Change**: `role: (i % 2 === 0 ? "user" : "assistant") as const,` → `role: (i % 2 === 0 ? "user" : "assistant") as "user" | "assistant",`. Verified with `npm run check` (typecheck, lint, 308 tests all pass).
