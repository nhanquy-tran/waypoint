Depends on: #38
Touches: intro-requests, supabase/migrations

# Intro requests

Implements #39.

## Why
There is no open chat between students. A student asks for an intro; only if the other accepts are their school emails revealed to each other (decision 0002).

## What changes
- Migration: table `public.intro_requests`, functions `send_intro_request`, `answer_intro_request`, `intro_contact`.
- PGlite tests in `supabase/tests/intro-requests.test.ts`.

## Out of scope
- Notifications, the LinkUp page, blocking and reporting.
