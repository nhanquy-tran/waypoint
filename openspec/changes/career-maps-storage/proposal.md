Depends on: none
Touches: career-maps, supabase/migrations

# Career maps storage

Implements #10.

## Why
Each generated or regenerated map is kept so the student sees the latest one and counselors can later see it; the source (AI or rules) is recorded.

## What changes
- Migration: table `public.career_maps`, function `public.latest_career_map()`.
- PGlite tests in `supabase/tests/career-maps.test.ts`.

## Out of scope
- Counselor access (a later change), generating maps, the page.
