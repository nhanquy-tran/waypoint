# Design

## Data model
No new table.

## Contracts
- `admin_list_users(p_query text default '', p_role public.app_role default null) returns table (id uuid, display_name text, email text, role public.app_role, campus text)` (`security definer`, `set search_path = ''`; revoke from public and anon; grant to authenticated): caller must be an admin, else errcode `42501`; filters by role when given and by name or email containing the trimmed query (case-insensitive); ordered by display name then id; at most 200 rows.
- `organisationAction` and `partnerActivityAction` updates use `.select()` after `.update(...)`; zero returned rows → `{ ok: false, error: "not_found" }`.
- `isUuid(value)`: true only for the canonical 8-4-4-4-12 hex form; the review page redirects to `/counselor` when the id is not a uuid.

## Failure modes
Non-admin: 42501. Updates on rows the caller cannot see: `not_found` instead of a false success.

## Alternatives
An admin select policy on profiles: opens every column through every query; a function returns only the columns the page needs.

## ADR impact
Follows decision 0004.
