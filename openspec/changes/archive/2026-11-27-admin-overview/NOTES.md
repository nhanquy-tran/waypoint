# Notes: admin-overview (#83)

## What changed

New migration `supabase/migrations/20261127183644_admin_overview.sql` adds one
security-definer function `public.admin_overview()` returning `jsonb`, per the
design:

- `language plpgsql stable security definer set search_path = ''`.
- Body raises SQLSTATE `42501` unless `public.current_app_role() = 'admin'`.
- Grants: `revoke execute ... from public, anon`; `grant execute ... to authenticated`
  (matches the existing `admin_set_role` / `counselor_cohort_summary` pattern, and the
  design's "revoke from public and anon; grant to authenticated"). An anon caller has no
  execute grant, so the "refused callers" scenario's anon case also fails with `42501`.
- Result keys: `usersByRole` (student/counselor/partner/admin, all present even at 0),
  `quizzes`, `maps.total`, `maps.today`, `maps.week`, `connections`, `pendingRequests`,
  `aiUsesToday`. `today` is the current UTC day; `week` is the last 7 days including today
  (today's UTC midnight minus 6 days).

Note: the design line reads "`language sql stable security definer`" but also "(plpgsql)";
the body must `raise`, so it is written in `plpgsql` (consistent with
`counselor_cohort_summary` and `admin_set_role`).

## How each scenario is verified

- `a small system`: the single test inserts 5 users (3 students, 1 counselor, 1 admin),
  one quiz response, three maps (today, 3 days ago, 10 days ago), one accepted and one
  pending intro request, and today's AI use (2 chat + 1 map), then asserts every key —
  `usersByRole {3,1,0,1}`, `quizzes 1`, `maps {3,1,2}`, `connections 1`,
  `pendingRequests 1`, `aiUsesToday 3`.
- `refused callers`: counselor, student and anon all get `42501`.

## Checks

- `npx vitest run supabase/tests/admin-overview.test.ts` — 2 passed.
- `npm run check` — typecheck, lint, 195 tests passed (44 files).
- `npm run build` — Next.js production build succeeded.

## Test concerns

None.

## Docs to update

None.
