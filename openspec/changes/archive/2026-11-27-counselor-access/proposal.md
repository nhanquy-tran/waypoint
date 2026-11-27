Depends on: #10, #11
Touches: counselor-access, supabase/migrations

# Counselor access to their campus

Implements #36.

## Why
Counselors follow their students' themes and activities (decision 0004). Access stops at their own campus and never includes private reflections or AI usage.

## What changes
- Migration: `public.current_campus()` and select policies for counselors on `profiles`, `career_maps` and `saved_activities`.
- PGlite tests in `supabase/tests/counselor-access.test.ts`.

## Out of scope
- Reviews and notes (#37), the counselor page, cohort statistics.
