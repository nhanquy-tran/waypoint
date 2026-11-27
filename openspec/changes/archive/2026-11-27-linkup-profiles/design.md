# Design

## Data model
`public.linkup_profiles (user_id uuid primary key references public.profiles (id) on delete cascade, looking_for text not null default '' check (char_length(looking_for) <= 200), project text not null default '' check (char_length(project) <= 500), interests text[] not null default '{}' check (cardinality(interests) <= 8), strengths text[] not null default '{}' check (cardinality(strengths) <= 8), visible boolean not null default true, updated_at timestamptz not null default now())`.
- RLS enabled; owner-only policies for select, insert and update. Grants to authenticated: `select`, `insert (user_id, looking_for, project, interests, strengths, visible)`, `update (looking_for, project, interests, strengths, visible, updated_at)`. No delete (hide instead; account deletion cascades).
- Other students never read the table directly. They use:
- `public.linkup_directory() returns table (user_id uuid, display_name text, campus text, grade smallint, looking_for text, project text, interests text[], strengths text[])` (`security definer`, `set search_path = ''`): visible profiles of users with role `student`, excluding the caller, ordered by `updated_at desc, user_id`, at most 200 rows. No email. Signed out: errcode 42501. Revoke from public and anon; grant to authenticated.

## Contracts
The directory columns are what peers see: name, campus, grade, looking for, project, interests, strengths.

## Failure modes
Hidden or non-student profiles never appear. Bad lengths: 23514.

## Alternatives
A view with `security_invoker = false`: same effect, but a function makes the column list, the caller exclusion and the row cap explicit.

## ADR impact
Follows decision 0002 (no email before an accepted request).
