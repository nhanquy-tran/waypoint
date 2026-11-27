Depends on: none
Touches: account-deletion, supabase/migrations

# Delete my account

Implements #3.

## Why
Students can delete everything at any time (decision 0002). Deleting must be deliberate: the user types DELETE.

## What changes
- Migration: `public.delete_my_account(confirmation text)`.
- PGlite tests in `supabase/tests/account-deletion.test.ts`.

## Out of scope
- The settings button and sign-out after deletion.
