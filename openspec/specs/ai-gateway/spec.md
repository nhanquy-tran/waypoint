# ai-gateway Specification

## Purpose
Limits how often each student can use the AI each day, enforced in the database and failing closed.

## Requirements

### Requirement: Each use consumes one unit of today's quota
`consume_ai_quota(kind)` SHALL count one use of `chat` or `map` for the caller today (UTC) and SHALL return the uses left, from a daily limit of 30 chat messages and 3 career maps.

#### Scenario: first uses return what is left
File: `supabase/tests/ai-limits.test.ts`
- **GIVEN** student Minh with no use today
- **WHEN** Minh calls `consume_ai_quota('map')` twice and `consume_ai_quota('chat')` once
- **THEN** the map calls return 2 and 1, the chat call returns 29, and `ai_quota_remaining()` returns chat 29 and map 1

### Requirement: Over the limit the call fails and nothing is counted
When the caller has used the whole limit for that kind today, the function SHALL fail with SQLSTATE P0001 and message `ai_quota_exceeded`, and SHALL not raise the count.

#### Scenario: the fourth career map today is refused
File: `supabase/tests/ai-limits.test.ts`
- **GIVEN** student Minh who has called `consume_ai_quota('map')` three times today
- **WHEN** Minh calls it a fourth time
- **THEN** it fails with SQLSTATE P0001 and message `ai_quota_exceeded`, and Minh's `map` count for today is still 3

#### Scenario: limits are per student and per kind
File: `supabase/tests/ai-limits.test.ts`
- **GIVEN** Minh has used all 3 maps today and Lan has used none
- **WHEN** Lan calls `consume_ai_quota('map')` and Minh calls `consume_ai_quota('chat')`
- **THEN** Lan's call returns 2 and Minh's returns 29

### Requirement: Usage is private and the function fails closed
Students SHALL see only their own usage rows and SHALL not write them directly; a signed-out caller SHALL get SQLSTATE 42501 and an unknown kind SHALL get 22023.

#### Scenario: no direct writes and no peeking
File: `supabase/tests/ai-limits.test.ts`
- **GIVEN** Minh and Lan have each used one chat today
- **WHEN** Minh selects from `ai_usage` and tries `update public.ai_usage set count = 0`
- **THEN** the select returns only Minh's row and the update fails with SQLSTATE 42501

#### Scenario: anonymous caller and unknown kind
File: `supabase/tests/ai-limits.test.ts`
- **GIVEN** student Minh
- **WHEN** an anonymous caller calls `consume_ai_quota('chat')` and Minh calls `consume_ai_quota('image')`
- **THEN** they fail with SQLSTATE 42501 and 22023, and no usage row exists
