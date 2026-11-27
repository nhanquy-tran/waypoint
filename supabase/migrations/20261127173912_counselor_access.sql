-- Counselor access (issue #36): counselors follow their students' themes and activities
-- (decision 0004). Access stops at their own campus and never includes private reflections
-- or AI usage. The caller's campus, read through a security-definer function like
-- current_app_role(), plus additive select policies on the three tables a counselor page reads.

create function public.current_campus() returns text
language sql stable security definer set search_path = '' as $$
  select campus from public.profiles where id = (select auth.uid())
$$;
revoke execute on function public.current_campus() from public, anon;
grant execute on function public.current_campus() to authenticated;

-- A counselor sees the profiles of students on their own campus (and, via the existing own
-- policy, their own profile). Fails closed when current_campus() is null.
create policy profiles_select_campus_counselor on public.profiles
  for select to authenticated
  using (
    public.current_app_role() = 'counselor'::public.app_role
    and public.current_campus() is not null
    and role = 'student'::public.app_role
    and campus = public.current_campus()
  );

create policy career_maps_select_campus_counselor on public.career_maps
  for select to authenticated
  using (
    public.current_app_role() = 'counselor'::public.app_role
    and public.current_campus() is not null
    and exists (
      select 1 from public.profiles p
      where p.id = career_maps.user_id
        and p.role = 'student'::public.app_role
        and p.campus = public.current_campus()
    )
  );

create policy saved_activities_select_campus_counselor on public.saved_activities
  for select to authenticated
  using (
    public.current_app_role() = 'counselor'::public.app_role
    and public.current_campus() is not null
    and exists (
      select 1 from public.profiles p
      where p.id = saved_activities.user_id
        and p.role = 'student'::public.app_role
        and p.campus = public.current_campus()
    )
  );

-- Gate fix (review of #36): campus is self-editable for students, and counselor access compares against the
-- caller's own campus, so staff must not change their own campus; only the server (service role) does.
-- Security invoker on purpose: current_user is the caller's role inside the trigger.
create function public.guard_staff_campus() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.campus is distinct from old.campus and old.role <> 'student' and current_user in ('authenticated', 'anon') then
    raise exception 'staff campus is set by an administrator' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger profiles_guard_staff_campus
  before update of campus on public.profiles
  for each row execute function public.guard_staff_campus();
