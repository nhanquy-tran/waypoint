# NOTES — quiz-responses

## Summary

Added `public.quiz_responses` (migration `20261127163149_quiz_responses.sql`) per the design: one row per student keyed on `user_id`, a JSON `answers` column guarded by a shape check (object with the six keys), `updated_at`, RLS so students touch only their own row, and column-level grants (select; insert `user_id, answers`; update `answers, updated_at`; no delete — account deletion cascades). `service_role` gets all.

No product code changed; the quiz page is out of scope. The shared `QuizAnswers` validator (#5) remains the value checker — the database only checks keys, as specified.

## Verification

All scenarios in `supabase/tests/quiz-responses.test.ts` pass (4/4):

- **save then retake** — insert then `on conflict (user_id) do update` leaves one row whose interests are `["music"]`.
- **missing key** — answers without `goals` and answers as a JSON array both fail with SQLSTATE 23514 (the check constraint).
- **another student and an anonymous caller** — Lan selects no rows, Lan's insert with Minh's id fails 42501 (insert `with check` policy), anonymous select returns no rows (no grant).
- **deleting the account removes the answers** — deleting `auth.users` cascades through `profiles` to `quiz_responses`, leaving no row.

`npm run check` and `npm run build` both pass.

## Docs to update

None.
