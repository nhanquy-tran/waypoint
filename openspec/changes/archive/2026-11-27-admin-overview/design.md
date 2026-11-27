# Design

## Data model
No new table.

## Contracts
`admin_overview() returns jsonb` (`language sql stable security definer set search_path = ''`; revoke from public and anon; grant to authenticated); the body first checks `public.current_app_role() = 'admin'` (plpgsql) and raises errcode `42501` otherwise.
Result:
`{ "usersByRole": { "student": n, "counselor": n, "partner": n, "admin": n }, "quizzes": n, "maps": { "total": n, "today": n, "week": n }, "connections": n, "pendingRequests": n, "aiUsesToday": n }`
- `quizzes`: rows in `quiz_responses`; `maps.today`: maps created on the current UTC day; `maps.week`: in the last 7 days including today;
- `connections`: accepted intro requests; `pendingRequests`: pending ones;
- `aiUsesToday`: sum of `ai_usage.count` for today (UTC), both kinds.
Every role key is present even when 0.

## Failure modes
Non-admin: 42501, nothing returned.

## Alternatives
One function per number: more round trips for one page.

## ADR impact
Follows decision 0004.
