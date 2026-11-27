-- Reflections (issue #12): private notes a student writes about what they learned,
-- optionally linked to one of their own saved activities. No counselor or admin policy:
-- the page promises "Only you can see these".

create table public.reflections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  activity_id uuid,
  created_at timestamptz not null default now(),
  -- A reflection can only point at an activity the same student saved. Removing the
  -- saved activity keeps the reflection and only clears the link (on delete set null),
  -- never erasing what the student wrote. A null activity_id skips the check (MATCH SIMPLE).
  constraint reflections_activity_saved_fk foreign key (user_id, activity_id)
    references public.saved_activities (user_id, activity_id)
    on delete set null (activity_id)
);

create index reflections_user_created on public.reflections (user_id, created_at desc);

alter table public.reflections enable row level security;

create policy reflections_select_own on public.reflections
  for select to authenticated using (user_id = (select auth.uid()));

create policy reflections_insert_own on public.reflections
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy reflections_delete_own on public.reflections
  for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.reflections from anon, authenticated;
grant select on public.reflections to authenticated;
grant insert (user_id, body, activity_id) on public.reflections to authenticated;
grant delete on public.reflections to authenticated;
grant all on public.reflections to service_role;
