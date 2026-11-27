-- Foundation: one profile per signed-in user, created by the sign-up trigger.
-- Roles: student (default), counselor, partner, admin. Only an admin (via the server) changes roles.

create type public.app_role as enum ('student', 'counselor', 'partner', 'admin');
create type public.app_language as enum ('en', 'vi');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text not null default '' check (char_length(display_name) <= 80),
  campus text check (campus is null or char_length(campus) between 1 and 80),
  grade smallint check (grade is null or grade between 6 and 12),
  role public.app_role not null default 'student',
  language public.app_language not null default 'en',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy profiles_select_own on public.profiles
  for select to authenticated using (id = (select auth.uid()));

create policy profiles_update_own on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name, campus, grade, language) on public.profiles to authenticated;
grant all on public.profiles to service_role;

-- The caller's role, for policies in later migrations. Null when signed out.
create function public.current_app_role() returns public.app_role
language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = (select auth.uid())
$$;
revoke execute on function public.current_app_role() from public, anon;
grant execute on function public.current_app_role() to authenticated, service_role;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    coalesce(new.email, ''),
    left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''), 80)
  );
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
