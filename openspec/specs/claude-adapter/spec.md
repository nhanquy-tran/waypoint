# claude-adapter Specification

## Purpose
One server-side adapter for calls to Claude Haiku 5.5 that returns text or a single error type callers fall back on.

## Requirements

### Requirement: Calls use the fixed model and limits and return the text
`careerMap` and `chat` SHALL call `claude-haiku-5-5` with 4000 and 600 output tokens respectively, pass the system prompt and messages, and return the text blocks joined in order.

#### Scenario: career map call
File: `apps/web/src/lib/ai/claude.test.ts`
- **GIVEN** a fake client that returns two text blocks `{"a":` and `1}` with stop reason `end_turn`
- **WHEN** `careerMap({ system: "S", user: "U" })` is called
- **THEN** it returns `{"a":1}` and the fake received model `claude-haiku-5-5`, `max_tokens` 4000, system `S` and one user message `U`

#### Scenario: chat call
File: `apps/web/src/lib/ai/claude.test.ts`
- **GIVEN** a fake client returning text `Hi`
- **WHEN** `chat` is called with two messages
- **THEN** it returns `Hi` and the fake received `max_tokens` 600 and both messages in order

### Requirement: Every failure becomes AiUnavailable
The adapter SHALL throw `AiUnavailable` with reason `refusal`, `truncated`, `empty`, `error` or `timeout` as the design defines, without exposing the client's error message.

#### Scenario: refusal, truncation and empty answers
File: `apps/web/src/lib/ai/claude.test.ts`
- **GIVEN** fakes returning stop reason `refusal`, stop reason `max_tokens`, and only whitespace text
- **WHEN** `chat` is called on each
- **THEN** they throw `AiUnavailable` with reasons `refusal`, `truncated` and `empty`

#### Scenario: client error and timeout
File: `apps/web/src/lib/ai/claude.test.ts`
- **GIVEN** a fake that rejects with `Error("secret detail")`, and a fake that never resolves with `timeoutMs` 50
- **WHEN** `careerMap` is called on each
- **THEN** they throw `AiUnavailable` with reasons `error` and `timeout`, and the first error's message does not contain `secret detail`

### Requirement: Missing configuration fails closed
`createAnthropicCaller` SHALL throw `AiUnavailable("not_configured")` when `ANTHROPIC_API_KEY` is missing or empty.

#### Scenario: no key
File: `apps/web/src/lib/ai/claude.test.ts`
- **GIVEN** an environment without `ANTHROPIC_API_KEY`, and one where it is empty
- **WHEN** `createAnthropicCaller(env)` is called
- **THEN** both throw `AiUnavailable` with reason `not_configured`
