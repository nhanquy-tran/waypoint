Depends on: #4, #6, #10, #39, #41
Touches: admin-overview, supabase/migrations

# Admin overview statistics

Implements #83.

## Why
Admins need the app's vital signs at a glance, computed in SQL.

## What changes
- Migration: `public.admin_overview()`.
- PGlite tests in `supabase/tests/admin-overview.test.ts`.

## Out of scope
- Charts over time, the admin page.
