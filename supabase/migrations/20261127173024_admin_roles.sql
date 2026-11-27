-- Admin roles and audit log (issue #41): only admins change roles, and every change is
-- recorded. The audit log is written only by the security-definer function below; admins can
-- read it, everyone else sees nothing, and no one inserts, updates or deletes rows directly.

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null check (char_length(action) between 1 and 40),
  target_id uuid references public.profiles (id) on delete set null,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.audit_log enable row level security;

create policy audit_log_select_admin on public.audit_log
  for select to authenticated
  using (public.current_app_role() = 'admin'::public.app_role);

revoke all on public.audit_log from anon, authenticated;
grant select on public.audit_log to authenticated;
grant all on public.audit_log to service_role;

-- Sets another user's role. Caller must be a signed-in admin (42501); an unknown target or an
-- admin demoting themselves raises 22023. The update and the log row happen together.
create function public.admin_set_role(p_target uuid, p_role public.app_role) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_caller uuid;
  v_old public.app_role;
begin
  v_caller := (select auth.uid());
  if v_caller is null or (select public.current_app_role()) is distinct from 'admin'::public.app_role then
    raise exception 'admin only' using errcode = '42501';
  end if;

  select role into v_old from public.profiles where id = p_target;
  if v_old is null then
    raise exception 'unknown target' using errcode = '22023';
  end if;

  if p_target = v_caller and p_role is distinct from 'admin'::public.app_role then
    raise exception 'an admin cannot demote themselves' using errcode = '22023';
  end if;

  update public.profiles set role = p_role where id = p_target;

  insert into public.audit_log (actor_id, action, target_id, detail)
  values (v_caller, 'set_role', p_target, jsonb_build_object('from', v_old::text, 'to', p_role::text));
end;
$$;

revoke execute on function public.admin_set_role(uuid, public.app_role) from public, anon;
grant execute on function public.admin_set_role(uuid, public.app_role) to authenticated;
