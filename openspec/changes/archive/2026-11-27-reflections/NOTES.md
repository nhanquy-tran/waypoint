# Reflections — implementation notes

## What changed

New migration `supabase/migrations/20261127165953_reflections.sql` adds `public.reflections`:

- Columns and constraints exactly as the design: `id` (uuid pk), `user_id` (fk → profiles, cascade), `body` (1–2000 chars after trim), nullable `activity_id`, `created_at`.
- Composite FK `(user_id, activity_id) → saved_activities (user_id, activity_id)` with `on delete set null (activity_id)`, so a reflection can only link to an activity the same student saved, and unsaving clears the link without deleting the note.
- Index `(user_id, created_at desc)` for the newest-first listing.
- RLS enabled; `authenticated` policies for select, insert and delete of own rows only (no update, no counselor/admin policy — reflections stay private).
- Grants: `select`, `insert (user_id, body, activity_id)`, `delete` to `authenticated`; `all` to `service_role`.

Tests were already written (`supabase/tests/reflections.test.ts`, commit d751125) and now pass.

## How each scenario is verified

- **write two, newest first** — two inserts as Minh, then `order by created_at desc, id desc` returns `Second note`, `First note`.
- **empty and too long** — a three-space body and a 2001-char body both fail the `char_length(btrim(body)) between 1 and 2000` check with SQLSTATE 23514.
- **linking** — a reflection linked to Minh's saved activity succeeds; one linked to an activity he has not saved fails the composite FK with 23503.
- **unsaving keeps the reflection** — deleting the saved activity leaves the reflection with `activity_id` null (on delete set null).
- **another student and an anonymous caller** — Lan sees none of Minh's rows, Lan's insert under Minh's id fails 42501 (RLS), and an anonymous select fails 42501 or returns no rows.

## Test concerns

None.

## Docs to update

None required (migration-only change; no app code, no spec outside the delta).
