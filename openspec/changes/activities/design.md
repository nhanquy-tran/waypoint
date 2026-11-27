# Design

## Data model
- `public.activities (id uuid primary key default gen_random_uuid(), title text not null check (char_length(btrim(title)) between 1 and 120), summary text not null default '' check (char_length(summary) <= 500), category text not null check (category in ('arts', 'technology', 'academic', 'service', 'leadership', 'business', 'sports')), commitment text not null default '' check (char_length(commitment) <= 60), skills text[] not null default '{}' check (cardinality(skills) <= 8), is_example boolean not null default true, created_at timestamptz not null default now())`.
  - RLS enabled; policy: select for `authenticated` using `true`. Grant `select` to authenticated only; writes by `service_role` (all).
- `public.saved_activities (user_id uuid not null references public.profiles (id) on delete cascade, activity_id uuid not null references public.activities (id) on delete restrict, status text not null default 'saved' check (status in ('saved', 'in_progress', 'completed')), updated_at timestamptz not null default now(), primary key (user_id, activity_id))`.
  - `on delete restrict`: an activity a student has saved cannot be deleted, so nobody's progress silently disappears (platform notes). Retiring activities is a later change.
  - RLS enabled; policies for `authenticated`: select, insert, update and delete own rows (`user_id = (select auth.uid())`, `with check` the same).
  - Grants to authenticated: `select`, `insert (user_id, activity_id, status)`, `update (status, updated_at)`, `delete`.
  - The primary key makes saving the same activity twice impossible (23505).

## Contracts
Status values `saved`, `in_progress`, `completed` are used by the activities and progress pages.

## Failure modes
Unknown category or status: 23514. Double save: 23505. Writing the catalogue as a student: 42501. Deleting a saved activity from the catalogue: 23503.

## Alternatives
Soft-delete on activities now: not needed until partners can edit; restrict is simpler and safe.

## ADR impact
Follows decision 0002.
