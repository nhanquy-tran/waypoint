# Notes: monitoring (#139)

## What changed

- `supabase/migrations/20261127230735_monitoring.sql`
  - `public.error_log` table (identity id, `source` in server/ai/database, `message` 1–300 chars, `count`, `first_seen`/`last_seen`, unique on `(source, message)`), RLS-enabled with an admin-only select policy and `select` for authenticated / `all` for service_role, no direct writes for authenticated.
  - `public.log_error(p_source, p_message)` — security definer, `set search_path = ''`, execute revoked from public/anon/authenticated and granted to service_role only. Trims the message, replaces emails and 9+ digit runs with `[removed]`, cuts to 300 chars, deletes rows older than 30 days by `last_seen`, then upserts on `(source, message)`. Unknown source raises `22023`.
  - `public.ai_usage_daily()` — security definer, admins only (else `42501`), returns the last 14 UTC days newest first with `chats`, `maps` and distinct `students` per day, one row per day even when empty.
- `packages/shared/src/i18n.ts` — added the `monitoring.*` keys in both English and Vietnamese.
- `apps/web/src/components/monitoring-view.tsx` — implemented `MonitoringView({ locale, usage, errors })`: the 14-day usage table (day `dd/mm`, chats, maps, students, plus a totals row) and the error table (source, message, count, last seen) or the no-errors text.

## How each scenario is verified

- `repeats and redaction` — two `log_error('ai', 'timeout for minh@school.edu.vn')` calls and one `log_error('server', 'call 0901234567 failed')` produce exactly two rows: `ai`/`timeout for [removed]` with count 2, and `server`/`call [removed] failed` with count 1. Passing in `supabase/tests/monitoring.test.ts`.
- `refused callers and sources` — a student calling `log_error` gets `42501` (no execute grant) and the service role with an unknown source gets `22023`. Passing.
- `two days of use` — `ai_usage_daily()` returns 14 rows, today `{chats 5, maps 1, students 2}` and yesterday `{chats 0, maps 1, students 1}`; a student's call raises `42501` and their `select` on `error_log` returns no rows. Passing.
- `Vietnamese view` — rendering `MonitoringView` with locale `vi` and two usage days contains the total `5` and `t("vi", "monitoring.noErrors")`. Passing in `apps/web/src/components/monitoring-view.test.tsx`.

## Checks

- `npm run check` passes (typecheck, lint, 291 tests).
- `npm run build` passes.
- Migration version `20261127230735` is newer than the latest on main (`20261127223530`) and unique; no destructive statements (the `delete` is inside the `log_error` function body, not applied at migration time).

## Test concerns

None.

## Docs to update

None.
