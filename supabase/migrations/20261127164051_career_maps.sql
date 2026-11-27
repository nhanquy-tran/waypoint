-- Career maps (issue #10): every generated or regenerated map is kept as history,
-- marked with its source (AI or rule-based). Maps are private to the student and
-- never edited; deleting the account removes them by cascade.
-- The map shape is only checked shallowly here; the app validates the full CareerMap before insert.

create table public.career_maps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  source text not null check (source in ('ai', 'rules')),
  map jsonb not null check (jsonb_typeof(map) = 'object' and map ? 'themes' and jsonb_typeof(map -> 'themes') = 'array'),
  created_at timestamptz not null default now()
);

create index career_maps_user_created on public.career_maps (user_id, created_at desc);

alter table public.career_maps enable row level security;

create policy career_maps_select_own on public.career_maps
  for select to authenticated using (user_id = (select auth.uid()));

create policy career_maps_insert_own on public.career_maps
  for insert to authenticated with check (user_id = (select auth.uid()));

revoke all on public.career_maps from anon, authenticated;
grant select on public.career_maps to authenticated;
grant insert (user_id, source, map) on public.career_maps to authenticated;
grant all on public.career_maps to service_role;

-- The caller's newest map (created_at desc, id desc as the tie-break), at most one row.
create function public.latest_career_map() returns setof public.career_maps
language sql stable security invoker set search_path = '' as $$
  select * from public.career_maps
  where user_id = (select auth.uid())
  order by created_at desc, id desc
  limit 1;
$$;

revoke execute on function public.latest_career_map() from public, anon;
grant execute on function public.latest_career_map() to authenticated;
