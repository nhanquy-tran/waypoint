-- LinkUp profiles (issue #38): a short profile each student owns and edits, visible by
-- default, plus the directory function other students browse to find teammates. The
-- directory never returns an email (decision 0002): only name, campus, grade and the
-- profile fields. Hiding a profile is an update; account deletion cascades.

create table public.linkup_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  looking_for text not null default '' check (char_length(looking_for) <= 200),
  project text not null default '' check (char_length(project) <= 500),
  interests text[] not null default '{}' check (cardinality(interests) <= 8),
  strengths text[] not null default '{}' check (cardinality(strengths) <= 8),
  visible boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.linkup_profiles enable row level security;

create policy linkup_profiles_select_own on public.linkup_profiles
  for select to authenticated using (user_id = (select auth.uid()));

create policy linkup_profiles_insert_own on public.linkup_profiles
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy linkup_profiles_update_own on public.linkup_profiles
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on public.linkup_profiles from anon, authenticated;
grant select on public.linkup_profiles to authenticated;
grant insert (user_id, looking_for, project, interests, strengths, visible) on public.linkup_profiles to authenticated;
grant update (looking_for, project, interests, strengths, visible, updated_at) on public.linkup_profiles to authenticated;
grant all on public.linkup_profiles to service_role;

-- The directory peers browse: visible student profiles other than the caller, capped at 200.
-- Security definer so it can read other students' profiles despite owner-only RLS; the caller
-- is excluded with auth.uid(). Signed-out callers have no execute grant (SQLSTATE 42501).
create function public.linkup_directory()
returns table (
  user_id uuid,
  display_name text,
  campus text,
  grade smallint,
  looking_for text,
  project text,
  interests text[],
  strengths text[]
)
language sql stable security definer set search_path = '' as $$
  select
    lp.user_id,
    p.display_name,
    p.campus,
    p.grade,
    lp.looking_for,
    lp.project,
    lp.interests,
    lp.strengths
  from public.linkup_profiles lp
  join public.profiles p on p.id = lp.user_id
  where lp.visible
    and p.role = 'student'::public.app_role
    and lp.user_id <> (select auth.uid())
  order by lp.updated_at desc, lp.user_id
  limit 200
$$;

revoke execute on function public.linkup_directory() from public, anon;
grant execute on function public.linkup_directory() to authenticated;
