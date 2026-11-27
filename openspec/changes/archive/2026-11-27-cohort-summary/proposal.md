Depends on: #6, #10, #36, #37
Touches: cohort-summary, supabase/migrations

# Cohort summary for counselors

Implements #81.

## Why
Counselors see their campus at a glance: how many students have a map, which maps need a look, and the most common themes and interests. Aggregated in SQL (platform notes: PostgREST row limit).

## What changes
- Migration: `public.counselor_cohort_summary(p_grade smallint default null)`.
- PGlite tests in `supabase/tests/cohort-summary.test.ts`.

## Out of scope
- The counselor page, per-activity engagement, exports.
