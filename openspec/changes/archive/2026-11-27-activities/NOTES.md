# Notes — activities (issue #11)

## Summary

Added migration `supabase/migrations/20261127165131_activities.sql` with the two tables from the design:

- `public.activities` — read-only catalogue for `authenticated` (select policy `using (true)`), written only by `service_role`.
- `public.saved_activities` — one row per student+activity (composite primary key), status in `saved`/`in_progress`/`completed`, RLS scoped to `user_id = (select auth.uid())` for select/insert/update/delete, column-level grants for the user-editable fields.

One deviation from `design.md`: the FK is `on delete no action` rather than `on delete restrict`. The spec's scenario fixes the SQLSTATE at **23503** (foreign key violation); `restrict` raises **23001** in PostgreSQL, so the spec is met by the default `no action`. Behaviour is identical (the delete is blocked; no progress is lost).

## Scenario verification

All six tests in `supabase/tests/activities.test.ts` pass:

- reading and writing the catalogue — Minh sees the two service-inserted rows ordered by title; Minh's insert and the anonymous select both fail with 42501.
- catalogue checks — `cooking` category and blank title both fail with 23514.
- save, progress and complete — a saved row ends `completed` after the two updates.
- invalid status and double save — second save fails 23505; `done` fails 23514.
- another student — Lan sees none of Minh's rows, her update changes 0 rows, and inserting under Minh's id fails 42501.
- deleting a saved activity — service delete fails 23503 and Minh's completed row remains.

`npm run check` (typecheck + lint + 113 unit tests) and `npm run build` both pass.

## Test concerns

None.

## Docs to update

None.
