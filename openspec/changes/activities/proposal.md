Depends on: none
Touches: activities, supabase/migrations

# Activities and saved activities

Implements #11.

## Why
Students browse clubs, competitions and programmes and track the ones they try: saved, in progress, completed. The catalogue is managed by the server for now (partners and admins later).

## What changes
- Migration: tables `public.activities` and `public.saved_activities`.
- PGlite tests in `supabase/tests/activities.test.ts`.

## Out of scope
- Seeding the 26 example activities, partner and admin editing, the page.
