# Design

## Data model
`public.career_maps (id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles (id) on delete cascade, source text not null check (source in ('ai', 'rules')), map jsonb not null check (jsonb_typeof(map) = 'object' and jsonb_typeof(map -> 'themes') = 'array'), created_at timestamptz not null default now())`, index on `(user_id, created_at desc)`.
- RLS enabled. Policies for `authenticated`: select own rows; insert with check `user_id = (select auth.uid())`.
- Grants to authenticated: `select`, `insert (user_id, source, map)`. No update or delete: maps are history; deleting the account removes them by cascade.
- Retention: until the account is deleted.

## Contracts
- `latest_career_map() returns setof public.career_maps` (`language sql stable security invoker set search_path = ''`): the caller's newest row by `created_at desc, id desc`, at most one. Grant execute to authenticated.
- `map` holds the shared `CareerMap` (#9), validated by the app before insert.

## Failure modes
Bad source or shape: 23514. Another user's id: 42501. Updates and deletes by users: 42501.

## Alternatives
Keeping only one map per user: loses the history counselors will want to compare.

## ADR impact
Follows decision 0002 and 0003.
