-- Admin user list (issue #149): the admin page needs a read path for all profiles.
-- RLS gives each user only their own row, so a security-definer function returns exactly
-- the columns the page needs, filtered by role and name/email, ordered by name, at most 200.
-- Callers who are not admins fail closed with 42501.

create function public.admin_list_users(p_query text default '', p_role public.app_role default null)
returns table (id uuid, display_name text, email text, role public.app_role, campus text)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_query text;
begin
  if (select public.current_app_role()) is distinct from 'admin'::public.app_role then
    raise exception 'admin only' using errcode = '42501';
  end if;

  v_query := btrim(coalesce(p_query, ''));

  return query
    select p.id, p.display_name, p.email, p.role, p.campus
    from public.profiles p
    where (p_role is null or p.role = p_role)
      and (
        v_query = ''
        or strpos(lower(p.display_name), lower(v_query)) > 0
        or strpos(lower(p.email), lower(v_query)) > 0
      )
    order by p.display_name, p.id
    limit 200;
end;
$$;

revoke execute on function public.admin_list_users(text, public.app_role) from public, anon;
grant execute on function public.admin_list_users(text, public.app_role) to authenticated;
