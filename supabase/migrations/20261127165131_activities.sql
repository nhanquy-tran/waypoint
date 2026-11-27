-- Activities (issue #11): a catalogue every signed-in user can read, and each
-- student's own list of saved activities with a status. The catalogue is written
-- by the service role only for now; partners and admins edit it later.

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  summary text not null default '' check (char_length(summary) <= 500),
  category text not null check (category in ('arts', 'technology', 'academic', 'service', 'leadership', 'business', 'sports')),
  commitment text not null default '' check (char_length(commitment) <= 60),
  skills text[] not null default '{}' check (cardinality(skills) <= 8),
  is_example boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.activities enable row level security;

create policy activities_select on public.activities
  for select to authenticated using (true);

revoke all on public.activities from anon, authenticated;
grant select on public.activities to authenticated;
grant all on public.activities to service_role;

-- A student saves an activity once (primary key); progress is one of three statuses.
-- Deleting an activity a student has saved fails (no action, SQLSTATE 23503) so nobody's
-- progress silently disappears.
create table public.saved_activities (
  user_id uuid not null references public.profiles (id) on delete cascade,
  activity_id uuid not null references public.activities (id) on delete no action,
  status text not null default 'saved' check (status in ('saved', 'in_progress', 'completed')),
  updated_at timestamptz not null default now(),
  primary key (user_id, activity_id)
);

alter table public.saved_activities enable row level security;

create policy saved_activities_select_own on public.saved_activities
  for select to authenticated using (user_id = (select auth.uid()));

create policy saved_activities_insert_own on public.saved_activities
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy saved_activities_update_own on public.saved_activities
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy saved_activities_delete_own on public.saved_activities
  for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.saved_activities from anon, authenticated;
grant select on public.saved_activities to authenticated;
grant insert (user_id, activity_id, status) on public.saved_activities to authenticated;
grant update (status, updated_at) on public.saved_activities to authenticated;
grant delete on public.saved_activities to authenticated;
grant all on public.saved_activities to service_role;
