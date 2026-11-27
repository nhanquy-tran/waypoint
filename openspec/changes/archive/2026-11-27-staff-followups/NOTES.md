# Notes — staff-followups (#149)

## What changed

- New migration `supabase/migrations/20261127234104_admin_list_users.sql`: a
  `security definer` `admin_list_users(p_query text default '', p_role public.app_role default null)`
  function that returns `(id, display_name, email, role, campus)` ordered by
  display name then id, at most 200 rows, filtered by role and by a
  case-insensitive name/email substring (`strpos(lower(...), lower(...))`, so
  `%`/`_` are not treated as wildcards). Non-admins get SQLSTATE 42501. Execute
  is revoked from `public`/`anon` and granted to `authenticated`, matching the
  existing admin functions.
- `apps/web/src/lib/actions/staff.ts`: `organisationAction` and
  `partnerActivityAction` now `.select()` after `.update(...)` and return
  `{ ok: false, error: "not_found" }` when the update matched no row (previously
  a false success). Added `isUuid` (canonical 8-4-4-4-12 hex, case-insensitive)
  and exported `ACTIVITY_CATEGORIES` for the partner form.
- Admin page now reads users through `admin_list_users` (RLS only exposes each
  user's own row, so the old `client.from("profiles").select()` could never list
  users). Role-change, organisation and activity/review saves now redirect via
  `resultRedirect` and pages read `readFlash` so errors reach the user instead of
  being silently dropped. The review redirect uses `isUuid` on the student id.
- Partner page wires `partnerActivityAction`; `PartnerView` gained an
  add-activity form and a top-level error line, `AdminView` and `StudentDetail`
  gained error lines. New EN/VI strings for the activity form and staff errors.

## Scenario verification

- Admins list users with filters (`supabase/tests/admin-list-users.test.ts`):
  passes — 4 rows ordered An/Hoa/Lan/Minh, `HOA` matches only Hoa, the student
  filter returns Lan then Minh, and Minh's call fails with 42501.
- Update with no matching row (`apps/web/src/lib/actions/staff.test.ts`):
  passes — a valid organisation form with an id against an empty table returns
  `not_found`.
- uuid check (`apps/web/src/lib/actions/staff.test.ts`): passes — canonical uuid
  true, `../admin` and `""` false.

`npm run check` (typecheck, lint, 298 unit tests) and `npm run build` both pass.

## Docs to update

None.
