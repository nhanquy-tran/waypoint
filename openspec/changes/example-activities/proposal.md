Depends on: #11
Touches: activities, supabase/migrations

# Example activities seed

Implements #29.

## Why
Students need something to browse before partners post real activities. Examples are marked so nobody mistakes them for real sign-ups.

## What changes
- Migration inserting the 12 example activities of the design, idempotent by title.
- PGlite tests in `supabase/tests/example-activities.test.ts`.

## Out of scope
- Vietnamese titles for activities (a later change adds translations), partner activities.
