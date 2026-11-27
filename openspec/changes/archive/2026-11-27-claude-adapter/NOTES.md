# Notes — claude-adapter (#57)

## Summary

Implemented the adapter in `apps/web/src/lib/ai/claude.ts` exactly as the design specifies:

- `AiUnavailable` with `reason: AiUnavailableReason` (already sketched in the committed skeleton).
- `MessagesClient` structural type, `ChatMessage`, `ModelCaller`.
- `createModelCaller(client, { timeoutMs = 20000 } = {})` returns `careerMap` (model `claude-haiku-5-5`, `max_tokens` 4000, one user message) and `chat` (`max_tokens` 600, messages passed in order). Both join text blocks in order, map `stop_reason` `refusal` → `AiUnavailable("refusal")` and `max_tokens` → `AiUnavailable("truncated")`, throw `"empty"` when the joined text is only whitespace, convert any non-`AiUnavailable` client rejection to `AiUnavailable("error")` (original message not exposed), and race the call against `timeoutMs` to throw `AiUnavailable("timeout")`.
- `createAnthropicCaller(env = process.env)` throws `AiUnavailable("not_configured")` when `ANTHROPIC_API_KEY` is missing or empty, otherwise returns `createModelCaller(new Anthropic({ apiKey }))`.

## Verification

- `npx vitest run apps/web/src/lib/ai/claude.test.ts` → 5/5 pass (career map call, chat call, refusal/truncated/empty, client error/timeout, no key).
- `npm run test` → 157/157 pass across all suites.
- `npm run lint -w web` → clean.

## Test concerns

`npm run check` fails at the typecheck step, and the failure is inside the test file, not the adapter:

`apps/web/src/lib/ai/claude.test.ts` defines

```ts
function attempt(env: NodeJS.ProcessEnv): unknown {
```

and then calls it with `{}` (line 135) and `{ ANTHROPIC_API_KEY: "" }` (line 139):

```ts
const missing = attempt({});
const empty = attempt({ ANTHROPIC_API_KEY: "" });
```

Next.js 16 augments `NodeJS.ProcessEnv` (`next/types/global.d.ts`) with a **required** `readonly NODE_ENV: 'development' | 'production' | 'test'`, so `{}` and `{ ANTHROPIC_API_KEY: "" }` are not assignable to `NodeJS.ProcessEnv`:

```
src/lib/ai/claude.test.ts(135,29): error TS2345: Argument of type '{}' is not assignable to parameter of type 'ProcessEnv'.
  Property 'NODE_ENV' is missing in type '{}' but required in type 'ProcessEnv'.
src/lib/ai/claude.test.ts(139,27): error TS2345: Argument of type '{ ANTHROPIC_API_KEY: string; }' is not assignable to parameter of type 'ProcessEnv'.
  Property 'NODE_ENV' is missing in type '{ ANTHROPIC_API_KEY: string; }' but required in type 'ProcessEnv'.
```

The likely intended fix is in the test helper (e.g. `attempt(env: Partial<NodeJS.ProcessEnv>)` or `Record<string, string | undefined>`); no change to `claude.ts` can make these calls typecheck, because the failing calls pass literals to the test's own `attempt` helper. I did not edit the test or work around it in the code. The debugger decides.

## Docs to update

None.

## Debugging

- **Failure**: `npm run check` fails at the typecheck step — `apps/web/src/lib/ai/claude.test.ts(135,29)` and `(139,27)`: `TS2345: Argument of type '{}' / '{ ANTHROPIC_API_KEY: string; }' is not assignable to parameter of type 'ProcessEnv'. Property 'NODE_ENV' is missing in type ... but required in type 'ProcessEnv'`.
- **Root cause**: Next.js 16 augments `NodeJS.ProcessEnv` with a required `readonly NODE_ENV: 'development' | 'production' | 'test'` (`node_modules/next/types/global.d.ts:23`). The "no key" scenario passes `{}` and `{ ANTHROPIC_API_KEY: "" }` to the test's own `attempt(env: NodeJS.ProcessEnv)` helper, and neither literal includes `NODE_ENV`.
- **Verdict**: test (wrong data — literals don't satisfy `NodeJS.ProcessEnv`).
- **Change**: in `apps/web/src/lib/ai/claude.test.ts`, `attempt({})` → `attempt({ NODE_ENV: "test" })` and `attempt({ ANTHROPIC_API_KEY: "" })` → `attempt({ NODE_ENV: "test", ANTHROPIC_API_KEY: "" })`. The scenario is unchanged: an environment without `ANTHROPIC_API_KEY` and one where it is empty.
- **Verification**: `npm run check` passes — typecheck, lint, and 157/157 tests across 33 files.
