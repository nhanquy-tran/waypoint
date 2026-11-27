Depends on: none
Touches: ai-gateway, supabase/migrations

# AI daily limits

Implements #4.

## Why
AI use is free for students, so each student gets a daily quota (decision 0003): 30 chat messages and 3 career maps per UTC day. The count lives in the database so concurrent requests cannot exceed it.

## What changes
- Migration: table `public.ai_usage`, functions `public.consume_ai_quota(kind text)` and `public.ai_quota_remaining()`.
- PGlite tests in `supabase/tests/ai-limits.test.ts`.

## Out of scope
- Calling the model, admin views of usage, changing limits per school.
