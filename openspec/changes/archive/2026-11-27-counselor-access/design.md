# Design

## Data model
No new table.
- `public.current_campus() returns text` (`language sql stable security definer set search_path = ''`): the caller's `profiles.campus`, null when signed out or unset. Revoke from public and anon; grant to authenticated.
- New policies (select, `to authenticated`), each with `public.current_app_role() = 'counselor' and public.current_campus() is not null`:
  - `profiles`: `role = 'student' and campus = public.current_campus()`.
  - `career_maps`: `exists (select 1 from public.profiles p where p.id = career_maps.user_id and p.role = 'student' and p.campus = public.current_campus())`.
  - `saved_activities`: same `exists` on `saved_activities.user_id`.
- No policy for counselors on `reflections`, `quiz_responses` or `ai_usage`: they stay private.
- Policies are additive to the owner policies (Postgres ORs permissive policies). No grants change.

## Contracts
Counselor pages read these tables with the counselor's own session, never the service role.

## Failure modes
A counselor with no campus sees nobody (fails closed). A student with role `counselor` set on someone else is impossible (roles change only through the server, decision 0004).

## Alternatives
A schools table with memberships: more structure than one pilot school needs; campus on the profile is enough now.

## ADR impact
Follows decisions 0002 and 0004.
