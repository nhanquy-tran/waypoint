Depends on: none
Touches: admin-roles, supabase/migrations

# Admin role changes and audit log

Implements #41.

## Why
Roles decide what counselors and partners can see (decision 0004), so only admins change them, and every change is logged.

## What changes
- Migration: table `public.audit_log`, function `public.admin_set_role(target uuid, new_role public.app_role)`.
- PGlite tests in `supabase/tests/admin-roles.test.ts`.

## Out of scope
- The admin page, other audited actions.
