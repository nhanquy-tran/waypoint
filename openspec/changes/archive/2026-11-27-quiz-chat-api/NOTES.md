# Notes: quiz-chat-api (#58)

## Summary

Implemented the quiz chat API:

- `apps/web/src/lib/quiz-chat/handle.ts` — `handleQuizChat(deps, body, locale)` with the checks in the design's order: no user → 401, invalid body → 400, quota errors → 429/503, model failure → 200 fallback, success → 200 `{ reply, remaining }`.
- `apps/web/src/app/api/quiz-chat/route.ts` — thin POST handler wiring Supabase (`auth.getUser`, profile `language`, `consume_ai_quota('chat')`) and the Claude adapter into the deps. It never logs message text and defaults the locale to `en`.
- `packages/shared/src/i18n.ts` — added `quizChat.fallback` in English and Vietnamese for the fallback reply (rule 5: no hard-coded user-facing copy).

## Verification

- **reply** — `handle.test.ts` "reply": 200 with the model reply and remaining 12; the system prompt contains the English `team` label.
- **unauthorized and invalid** — 401 for no user and 400 for unknown question id, empty message, and 21 history entries; quota and model never called.
- **over the limit and quota store down** — 429 `quota_exceeded` and 503 `unavailable`; model never called.
- **model unavailable in Vietnamese** — 200 `fallback: true` with a non-empty Vietnamese reply different from the English one.

`npm run check` (typecheck, lint, 169 tests) and `npm run build` both pass.

## Docs to update

None.

## Debugging

**Failure:** coverage gate — `apps/web/src/lib/**` branch coverage 73.61% < 80% (see `/tmp/check.log`).

**Root cause:** the new `handle.ts` implements the design's full "Valid when…" contract (questionId in `QUESTIONS`, message 1–1000 after trim, history ≤20 entries with `user`/`assistant` roles and string text), which is 39 branches. The committed scenario tests exercised only 25 of them (64.1%) — no test passed a non-record body, non-string question/message, an over-long message, a non-array history, an invalid history entry, a valid history (so the entry-validation loop and `isChatRole` never ran), or a non-Error quota throw. That dragged the `apps/web/src/lib/**` aggregate from its previous 84.8% (28/33) to 73.61% (53/72).

**Verdict:** test — the code is faithful to the design, but the tests left the design's required validation branches uncovered.

**Change:** in `apps/web/src/lib/quiz-chat/handle.test.ts` only, added coverage for those branches: an `accepts a valid history` case (exercises the entry loop and both `isChatRole` outcomes), a `rejects every invalid body shape` case (non-object body, non-string question id/message, over-long message, non-array history, non-record entry, bad role, non-string text), and a non-Error `"ai_quota_exceeded"` quota throw to the quota test. No production code changed. `handle.ts` is now 39/39 branches (100%); the lib aggregate is 93.06% (67/72) and `npm run check` passes (171 tests).
