Depends on: #11
Touches: reflections, supabase/migrations

# Reflections

Implements #12.

## Why
Students note what they learned ("Only you can see these"). A reflection may refer to one of their saved activities.

## What changes
- Migration: table `public.reflections`.
- PGlite tests in `supabase/tests/reflections.test.ts`.

## Out of scope
- Achievements, daily prompts, the progress page, counselor access (reflections stay private).
