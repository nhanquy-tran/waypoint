# Notes: admin-roles (#41)

## What changed

Added one migration, `supabase/migrations/20261127173024_admin_roles.sql`:

- `public.audit_log` table per the design (`id bigint identity`, `actor_id`/`target_id` referencing `profiles` with `on delete set null`, `action text` constrained to 1–40 chars, `detail jsonb` default `'{}'`, `created_at`). RLS enabled; only admins select (via `current_app_role()`), no insert/update/delete grants to `authenticated`.
- `public.admin_set_role(p_target uuid, p_role public.app_role)` — `security definer`, `set search_path = ''`, execute revoked from `public`/`anon` and granted to `authenticated`. Raises 42501 for a signed-out or non-admin caller, 22023 for an unknown target or an admin demoting themselves, otherwise updates `profiles.role` and inserts one `set_role` log row with `detail = {"from": <old>, "to": <new>}`.

No product code changed; this is a database-only change.

## How each scenario is verified

- **promote a counselor** — `admin_set_role(Hoa, 'counselor')` succeeds, Hoa's role is `counselor`, and the log has one `set_role` row by An for Hoa with `detail` `{from: student, to: counselor}`.
- **counselor and student** — counselor Hoa's call raises 42501; student Minh selects no rows from `audit_log`; Minh's direct insert raises 42501 (no insert grant); Minh remains a student.
- **refusals** — an unknown uuid and an admin setting their own role to `student` both raise 22023; An stays admin; the log stays empty (both refusals raise before any write).
- **target deleted** — deleting Hoa's `auth.users` row cascades through `profiles` and leaves the log entry with `target_id` null.

## Test concerns

None.

## Docs to update

None (database-only; no user-facing copy).
