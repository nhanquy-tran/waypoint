# Design

## Data model
`public.reflections (id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles (id) on delete cascade, body text not null check (char_length(btrim(body)) between 1 and 2000), activity_id uuid, created_at timestamptz not null default now(), foreign key (user_id, activity_id) references public.saved_activities (user_id, activity_id) on delete set null (activity_id))`, index on `(user_id, created_at desc)`.
- The composite foreign key means a reflection can only point at an activity the same student saved. `on delete set null (activity_id)`: removing the saved activity keeps the reflection and only drops the link (platform notes: never erase what the student wrote). A null `activity_id` skips the check (MATCH SIMPLE).
- RLS enabled; policies for `authenticated`: select, insert and delete own rows. Grants: `select`, `insert (user_id, body, activity_id)`, `delete`. No update (write a new one instead).
- Private: no counselor or admin policy (the page promises "Only you can see these").
- Retention: until the student deletes it or the account.

## Contracts
Listing newest first: `select ... order by created_at desc, id desc`.

## Failure modes
Empty or too long body: 23514. Link to an activity the student did not save: 23503. Another user's id: 42501.

## Alternatives
A plain foreign key to `activities`: would let a student link any activity; the composite key keeps it to their own.

## ADR impact
Follows decision 0002.
