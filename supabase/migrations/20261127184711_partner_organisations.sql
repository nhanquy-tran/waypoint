-- Partner organisations (issue #82): a partner keeps one organisation profile, posts its own
-- real activities (is_example false) linked to that organisation, and reads anonymous engagement
-- counts. Students keep their saved progress when a partner leaves.

create table public.organisations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  logo_emoji text not null default '' check (char_length(logo_emoji) <= 8),
  blurb text not null default '' check (char_length(blurb) <= 300),
  contact_email text not null default '' check (char_length(contact_email) <= 120),
  website text not null default '' check (website = '' or website ~ '^https://'),
  created_at timestamptz not null default now()
);

alter table public.organisations enable row level security;

-- Every signed-in user reads organisations (students see who runs an activity).
create policy organisations_select on public.organisations
  for select to authenticated using (true);

-- Only a partner creates or edits the organisation they own.
create policy organisations_insert_partner on public.organisations
  for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and public.current_app_role() = 'partner'::public.app_role
  );

create policy organisations_update_partner on public.organisations
  for update to authenticated
  using (
    owner_id = (select auth.uid())
    and public.current_app_role() = 'partner'::public.app_role
  )
  with check (
    owner_id = (select auth.uid())
    and public.current_app_role() = 'partner'::public.app_role
  );

revoke all on public.organisations from anon, authenticated;
grant select on public.organisations to authenticated;
grant insert (owner_id, name, logo_emoji, blurb, contact_email, website) on public.organisations to authenticated;
grant update (name, logo_emoji, blurb, contact_email, website) on public.organisations to authenticated;
grant all on public.organisations to service_role;

-- Activities gain an owning organisation. When a partner leaves, their activities stay, unlinked,
-- so a student's saved progress is never erased.
alter table public.activities
  add column organisation_id uuid references public.organisations (id) on delete set null;

-- A partner posts and edits only their own real activities, never examples.
create policy activities_insert_partner on public.activities
  for insert to authenticated
  with check (
    is_example = false
    and organisation_id is not null
    and public.current_app_role() = 'partner'::public.app_role
    and exists (
      select 1 from public.organisations o
      where o.id = organisation_id
        and o.owner_id = (select auth.uid())
    )
  );

create policy activities_update_partner on public.activities
  for update to authenticated
  using (
    is_example = false
    and organisation_id is not null
    and public.current_app_role() = 'partner'::public.app_role
    and exists (
      select 1 from public.organisations o
      where o.id = organisation_id
        and o.owner_id = (select auth.uid())
    )
  )
  with check (
    is_example = false
    and organisation_id is not null
    and public.current_app_role() = 'partner'::public.app_role
    and exists (
      select 1 from public.organisations o
      where o.id = organisation_id
        and o.owner_id = (select auth.uid())
    )
  );

grant insert (title, summary, category, commitment, skills, organisation_id, is_example) on public.activities to authenticated;
grant update (title, summary, category, commitment, skills) on public.activities to authenticated;

-- Anonymous engagement counts for the caller's activities: how many students saved and completed
-- each. Security definer so the partner aggregates across students without ever seeing who saved.
create function public.partner_activity_stats()
returns table (activity_id uuid, title text, saved bigint, completed bigint, students bigint)
language plpgsql security definer set search_path = '' as $$
declare
  v_org uuid;
begin
  if (select public.current_app_role()) is distinct from 'partner'::public.app_role then
    raise exception 'partner only' using errcode = '42501';
  end if;

  select o.id into v_org
  from public.organisations o
  where o.owner_id = (select auth.uid());

  if v_org is null then
    raise exception 'no organisation' using errcode = '42501';
  end if;

  return query
    select
      a.id,
      a.title,
      count(s.user_id) as saved,
      count(s.user_id) filter (where s.status = 'completed') as completed,
      count(distinct s.user_id) as students
    from public.activities a
    left join public.saved_activities s on s.activity_id = a.id
    where a.organisation_id = v_org
    group by a.id, a.title
    order by a.title;
end;
$$;

revoke execute on function public.partner_activity_stats() from public, anon;
grant execute on function public.partner_activity_stats() to authenticated;
