Depends on: none
Touches: quiz-responses, supabase/migrations

# Quiz responses storage

Implements #6.

## Why
The career map and LinkUp read the student's latest quiz answers. A retake replaces them (one row per student).

## What changes
- Migration: table `public.quiz_responses` with owner-only RLS and a shape check.
- PGlite tests in `supabase/tests/quiz-responses.test.ts`.

## Out of scope
- Validating option ids (the shared validator does that before saving), the quiz page.
