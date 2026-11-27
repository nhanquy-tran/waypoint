Depends on: #36
Touches: map-reviews, supabase/migrations

# Counselor map reviews

Implements #37.

## Why
Counselors mark each student's map reviewed or needing discussion and can leave a note the student sees.

## What changes
- Migration: table `public.map_reviews`.
- PGlite tests in `supabase/tests/map-reviews.test.ts`.

## Out of scope
- The counselor and progress pages, notifications.
