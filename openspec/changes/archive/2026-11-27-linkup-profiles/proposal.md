Depends on: none
Touches: linkup-profiles, supabase/migrations

# LinkUp profiles

Implements #38.

## Why
Students find teammates through a short LinkUp profile. Visible by default after the quiz, hideable at any time, and never showing email (decision 0002).

## What changes
- Migration: table `public.linkup_profiles` and function `public.linkup_directory()`.
- PGlite tests in `supabase/tests/linkup-profiles.test.ts`.

## Out of scope
- Intro requests (#39), match scores (#40), the page.
