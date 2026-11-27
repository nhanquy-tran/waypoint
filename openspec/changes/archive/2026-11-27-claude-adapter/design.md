# Design

## Data model
None.

## Contracts
- `class AiUnavailable extends Error { reason: "not_configured" | "timeout" | "refusal" | "truncated" | "empty" | "error" }`.
- `type MessagesClient = { messages: { create(params: { model: string; max_tokens: number; system: string; messages: { role: "user" | "assistant"; content: string }[] }): Promise<{ content: { type: string; text?: string }[]; stop_reason: string | null }> } }` (a structural subset of the SDK client, so tests pass a fake).
- `createModelCaller(client, { timeoutMs = 20000 } = {})` returns:
  - `careerMap({ system, user })`: model `claude-haiku-5-5`, `max_tokens` 4000, one user message.
  - `chat({ system, messages })`: model `claude-haiku-5-5`, `max_tokens` 600.
  - Both return the text blocks joined in order. `stop_reason` `refusal` → `AiUnavailable("refusal")`; `max_tokens` → `"truncated"`; no non-empty text → `"empty"`; a client error → `"error"` (the original message is not exposed); no answer within `timeoutMs` → `"timeout"`.
- `createAnthropicCaller(env = process.env)`: throws `AiUnavailable("not_configured")` when `ANTHROPIC_API_KEY` is missing or empty; otherwise `createModelCaller(new Anthropic({ apiKey }))`. Server-only module (never imported by client components).

## Failure modes
Every failure is `AiUnavailable`; callers use the rule-based map or a fallback chat message.

## Alternatives
Calling the SDK directly in each route: duplicates limits and error mapping.

## ADR impact
Follows decision 0003 (`@anthropic-ai/sdk` is already a dependency, decision 0001).
