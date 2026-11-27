# Notes: partner-organisations (#82)

## Summary

Added one additive migration, `supabase/migrations/20261127184711_partner_organisations.sql`:

- Table `public.organisations` with one organisation per partner (`owner_id` unique), RLS so every signed-in user reads, and only the owning partner inserts/edits.
- Column `public.activities.organisation_id` (`on delete set null`) so partner activities link to their organisation and stay, unlinked, when the partner leaves.
- Insert/update policies on `public.activities` so a partner writes only their own real activities (`is_example` false, own organisation).
- Function `public.partner_activity_stats()` (`security definer`, `set search_path = ''`, granted to authenticated) returning anonymous per-activity counts, refusing non-partners with `42501`.

## How each scenario is verified

- `create, edit and read` — Bao creates and edits his organisation, a second create fails `23505` (unique owner), a student's create fails `42501`, Lan reads the organisation.
- `invalid website` — `http://plain.example` fails the `website` check with `23514`.
- `partner activities` — Bao posts for his org; another partner's org and an example post fail `42501`; a seeded example update changes no row; Minh reads the activity with Bao's `organisation_id`.
- `stats` — Bao gets one row (saved 2, completed 1, students 2) for his activity only; Minh's call fails `42501`.
- `partner account deleted` — deleting Bao's auth user cascades to the organisation; the activity stays with `organisation_id` null and Minh's completed row remains.

## Verification

- `npx vitest run supabase/tests/partner-organisations.test.ts` — 5/5 pass (failed before the migration).
- `npx vitest run supabase/tests` — 67/67 pass.
- `npm run check` — pass (typecheck, lint, 204 tests).
- `npm run build` — pass.

## Docs to update

None (DB-only change; partner pages, approvals and deletion are out of scope for #82).
