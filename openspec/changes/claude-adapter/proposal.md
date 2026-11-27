Depends on: none
Touches: claude-adapter

# Claude model adapter

Implements #57.

## Why
The career map and the quiz chat call Claude Haiku 5.5 (decision 0003). One adapter keeps the model name, limits and error handling in one place, and turns every failure into one error the callers fall back on.

## What changes
- `apps/web/src/lib/ai/claude.ts`: `AiUnavailable`, `createModelCaller(client, options?)`, `createAnthropicCaller(env?)`.
- Tests with a fake client in `apps/web/src/lib/ai/claude.test.ts`.

## Out of scope
- Prompts (they exist in shared and in #25), quotas, routes.
