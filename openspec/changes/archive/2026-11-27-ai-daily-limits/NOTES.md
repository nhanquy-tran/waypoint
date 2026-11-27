# NOTES — ai-daily-limits

## Summary

Added one migration, `supabase/migrations/20261127161301_ai_daily_limits.sql`, implementing decision 0003's per-student daily AI quotas:

- `public.ai_usage` table (`user_id` → `profiles.id` on delete cascade, `day`, `kind` in `('chat','map')`, `count >= 0`, PK `(user_id, day, kind)`), RLS enabled with a select-own policy, only `select` granted to `authenticated`.
- `public.consume_ai_quota(p_kind text) returns integer` — security definer, `set search_path = ''`, fails closed (42501 signed out, 22023 unknown kind). A single conditional upsert counts the use and returns the uses left; when the count is already at the limit it returns no row and raises `ai_quota_exceeded` (P0001).
- `public.ai_quota_remaining() returns table (kind text, remaining integer)` — security invoker, always two rows (`chat`, `map`) with limit minus today's count.

## How each scenario is verified

All five scenarios in `supabase/tests/ai-limits.test.ts` pass (5/5), and the full suite (`npx vitest run supabase/tests`) is green (14/14).

- *first uses return what is left* — map returns 2 then 1, chat returns 29, and `ai_quota_remaining()` returns chat 29 / map 1.
- *the fourth career map today is refused* — fourth `map` call fails P0001 `ai_quota_exceeded` and the stored `count` stays 3.
- *limits are per student and per kind* — Lan's map returns 2 while Minh's map is exhausted; Minh's chat returns 29.
- *no direct writes and no peeking* — Minh's select returns only Minh's row; `update` fails 42501 (no update grant/policy).
- *anonymous caller and unknown kind* — anon gets 42501, `image` gets 22023, and no usage row exists.

## Test concerns

None — the tests matched the spec and design; no workarounds were needed.

## Docs to update

None. The change is database-only and decision 0003 already covers the limits.
