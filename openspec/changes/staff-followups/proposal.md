Depends on: #122, #146
Touches: staff-followups, supabase/migrations

# Admin user list and staff form follow-ups

Implements #149.

## Why
The review of #122 found that admins cannot list users (no read path), the partner activity form is not wired, staff errors are never shown, updates that match no row report success, and a redirect path uses an unchecked id.

## What changes
- Migration: `public.admin_list_users(p_query text default '', p_role public.app_role default null)`.
- `apps/web/src/lib/actions/staff.ts`: updates that match no row return `not_found`; `isUuid(value)`.
- Admin page uses `admin_list_users`; partner page wires `partnerActivityAction`; staff pages use `resultRedirect` and `readFlash` (#146); the review redirect checks `isUuid`.
- Tests: `supabase/tests/admin-list-users.test.ts`, additions in `apps/web/src/lib/actions/staff.test.ts`.

## Out of scope
- Pagination beyond 200 users, deleting users.
