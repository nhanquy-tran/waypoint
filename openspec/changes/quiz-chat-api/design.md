# Design

## Data model
None new; the quota uses `consume_ai_quota('chat')` (#4).

## Contracts
- `type Deps = { userId(): Promise<string | null>; consumeChatQuota(): Promise<number>; chat(req: { system: string; messages: { role: "user" | "assistant"; content: string }[] }): Promise<string> }`.
- Body: `{ questionId: string; message: string; history?: { role: "user" | "assistant"; text: string }[] }`. Valid when `questionId` is in `QUESTIONS`, `message` is 1–1000 characters after trimming, and `history` has at most 20 entries with those roles and string text.
- `handleQuizChat(deps, body: unknown, locale)` returns `{ status: number; body: object }`, checked in this order:
  1. no user → `401 { error: "unauthorized" }`;
  2. invalid body → `400 { error: "invalid_request" }`;
  3. `consumeChatQuota` throws with a message containing `ai_quota_exceeded` → `429 { error: "quota_exceeded" }`; any other quota error → `503 { error: "unavailable" }` (fail closed, the model is not called);
  4. build the prompt with `buildQuizChatPrompt` (#26) and call `chat`; on any error → `200 { reply: <fallback>, fallback: true }` where the fallback is a short fixed sentence in the locale suggesting to answer with what feels closest;
  5. success → `200 { reply, remaining }` with `remaining` from the quota.
- The route reads the locale from the profile language (default `en`), never logs message text, and returns the status and JSON body.

## Failure modes
Quota failure fails closed; model failure gives a friendly fallback; no stack traces or provider messages reach the client.

## Alternatives
Streaming replies: better feel, more moving parts; a short answer within 600 tokens is fast enough for the pilot.

## ADR impact
Follows decisions 0002 and 0003.
