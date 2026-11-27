# Notes

## What changed

One new migration, `supabase/migrations/20261127175328_map_reviews.sql`:

- `public.map_reviews` — one row per student (`student_id` primary key, `on delete cascade`), `counselor_id` (`on delete set null` so the review and note survive the counselor's account), `status` constrained to `reviewed`/`needs_discussion`, `note` (default `''`, max 1000 chars), `updated_at`. RLS enabled.
- Policies `to authenticated`:
  - `map_reviews_select_own` — a student reads only their own review.
  - `map_reviews_select_campus_counselor` — a counselor reads reviews of students on their campus (`current_app_role() = 'counselor'`, `current_campus() is not null`, `exists` on the student's profile, same as #36).
  - `map_reviews_insert_campus_counselor` / `map_reviews_update_campus_counselor` — the counselor rule plus `with check` `counselor_id = (select auth.uid())`.
- Grants: `select`, `insert (student_id, counselor_id, status, note)`, `update (counselor_id, status, note, updated_at)` to `authenticated`; `all` to `service_role`. No delete grant.

## Scenario verification (all in `supabase/tests/map-reviews.test.ts`, 4/4 green)

- **review then update** — Hoa inserts `needs_discussion` for Minh, updates to `reviewed`; one row remains with the note and Hoa's id.
- **other campus, non-counselor and bad values** — Hoa reviewing Lan (`Ocean Park`) and Minh reviewing himself fail `42501`; status `done` and a 1001-char note fail `23514`; no rows left behind.
- **student reads the note** — Minh selects only his own review, and his status update changes no row (or `42501`); the review is unchanged.
- **counselor leaves** — deleting Hoa's `auth.users` row cascades to her profile and clears `counselor_id` to null; the review remains.

## Checks

- `npx vitest run supabase/tests` — 55 passed.
- `npm run check` — typecheck, lint, 174 tests passed.
- `npm run build` — passed.

## Docs to update

None — no user-facing copy or new infrastructure.
