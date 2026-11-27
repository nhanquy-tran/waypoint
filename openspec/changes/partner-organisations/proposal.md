Depends on: #11, #29
Touches: partner-organisations, activities, supabase/migrations

# Partner organisations

Implements #82.

## Why
Real activities come from partners (clubs, competitions, programmes). A partner keeps an organisation profile, posts its own activities and sees how students engage with them.

## What changes
- Migration: table `public.organisations`, column `activities.organisation_id`, partner policies on `activities`, function `public.partner_activity_stats()`.
- PGlite tests in `supabase/tests/partner-organisations.test.ts`.

## Out of scope
- Partner pages, approving partner activities, deleting activities.
