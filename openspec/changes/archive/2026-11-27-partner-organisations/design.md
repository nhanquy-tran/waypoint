# Design

## Data model
- `public.organisations (id uuid primary key default gen_random_uuid(), owner_id uuid not null unique references public.profiles (id) on delete cascade, name text not null check (char_length(btrim(name)) between 1 and 80), logo_emoji text not null default '' check (char_length(logo_emoji) <= 8), blurb text not null default '' check (char_length(blurb) <= 300), contact_email text not null default '' check (char_length(contact_email) <= 120), website text not null default '' check (website = '' or website ~ '^https://'), created_at timestamptz not null default now())`.
  - RLS: select for authenticated (students see who runs an activity); insert and update only when `owner_id = (select auth.uid())` and `public.current_app_role() = 'partner'`. Grants: `select`, `insert (owner_id, name, logo_emoji, blurb, contact_email, website)`, `update (name, logo_emoji, blurb, contact_email, website)`.
  - One organisation per partner (unique owner). Deleting the partner's account deletes the organisation; its activities stay, unlinked (below), so students keep their saved progress.
- `alter table public.activities add column organisation_id uuid references public.organisations (id) on delete set null`.
  - New policies on `activities` for authenticated: insert and update when `is_example = false` and `organisation_id` belongs to an organisation owned by the caller with role `partner` (`with check` the same). Grants: `insert (title, summary, category, commitment, skills, organisation_id, is_example)`, `update (title, summary, category, commitment, skills)`.

## Contracts
`partner_activity_stats() returns table (activity_id uuid, title text, saved bigint, completed bigint, students bigint)` (`security definer`, `set search_path = ''`, grant to authenticated): for activities of the caller's organisation, ordered by title; `saved` counts rows with any status, `completed` those with status `completed`, `students` distinct students. Not a partner or no organisation: errcode `42501`. Partners see counts only, never who saved.

## Failure modes
Writes outside the partner's own organisation: 42501. Bad website or lengths: 23514.

## Alternatives
Letting admins post on behalf of partners: does not scale beyond the pilot.

## ADR impact
Follows decisions 0002 (no student identities to partners) and 0004.
