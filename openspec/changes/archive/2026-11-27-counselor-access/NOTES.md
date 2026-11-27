# Notes

## What changed

One new migration, `supabase/migrations/20261127173912_counselor_access.sql`:

- `public.current_campus() returns text` — `security definer`, `set search_path = ''`, reads the caller's `profiles.campus`; revoked from `public` and `anon`, granted to `authenticated` (the counselor page reads with the counselor's own session, so no `service_role` grant).
- Additive `select` policies `to authenticated` on `profiles`, `career_maps` and `saved_activities`, each gated on `current_app_role() = 'counselor' and current_campus() is not null` and restricted to students on the caller's campus (`exists` on `profiles` for the two child tables).
- No policies for counselors on `reflections`, `quiz_responses` or `ai_usage`; no grants changed.

## Scenario verification (all in `supabase/tests/counselor-access.test.ts`, 4/4 green)

- **same campus and other campus** — counselor Hoa sees her own profile (existing own policy) plus student Minh's on `Times City`, and Minh's map and saved activity; nothing of Lan (`Ocean Park`).
- **counselor without a campus** — `current_campus()` is null and Hoa sees only her own profile, failing closed.
- **private tables and writes** — Hoa's selects on `reflections`, `quiz_responses` and `ai_usage` return no rows, and her update of Minh's `display_name` affects 0 rows (only the own update policy applies).
- **student on the same campus** — Minh still sees only his own profile and map; the counselor policies require `current_app_role() = 'counselor'`.

## Checks

- `npx vitest run supabase/tests` — 50 passed.
- `npm run check` — typecheck, lint, 164 tests passed.
- `npm run build` — passed.

## Docs to update

None — no user-facing copy or new infrastructure.
