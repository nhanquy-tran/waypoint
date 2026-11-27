# NOTES

## Summary

Implemented the `intro_requests` data model and the three functions as designed:

- Migration `supabase/migrations/20261127171813_intro_requests.sql`:
  - `public.intro_requests` with the design's columns and check constraints, RLS enabled with a select-only policy for the pair, and no insert/update/delete grants for `authenticated` (service_role keeps full access, matching the existing table pattern).
  - Partial unique index on `(least(sender_id, recipient_id), greatest(sender_id, recipient_id)) where status in ('pending', 'accepted')` — one open or accepted request per pair, enforced in the database.
  - `send_intro_request`, `answer_intro_request`, `intro_contact` as `security definer`, `set search_path = ''`, revoked from public/anon and granted to authenticated.

## How each scenario is verified

All five scenarios in `supabase/tests/intro-requests.test.ts` pass (plus the full 42-test supabase suite):

- **send and refusals** — Lan (visible student) succeeds and starts `pending`; hidden Tuan, counselor Hoa and self all raise 22023.
- **one open request per pair** — a second same-direction and a reverse-direction request both hit the unique index and raise 23505.
- **decline then ask again** — the sender cannot answer (42501), Lan declines, and a fresh request succeeds.
- **before and after accepting** — `intro_contact` refuses while pending (42501), then returns each side's email after acceptance, and refuses a third student.
- **a third student** — a third student selects no rows (RLS) and a direct update has no grant (42501).

`npm run check` and `npm run build` both pass.

## Docs to update

None — no user-facing copy or doc change; this is an additive backend migration.
