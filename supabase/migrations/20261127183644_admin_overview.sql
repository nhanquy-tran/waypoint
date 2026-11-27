-- Admin overview (issue #83): the app's vital signs at a glance, aggregated in SQL
-- (decision 0004, platform notes: PostgREST row limit). One security-definer function
-- returns counts across roles, quizzes, maps, intro requests and today's AI use; the
-- caller must be an admin, otherwise it fails closed with 42501.

create function public.admin_overview()
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_students int;
  v_counselors int;
  v_partners int;
  v_admins int;
  v_quizzes int;
  v_maps_total int;
  v_maps_today int;
  v_maps_week int;
  v_connections int;
  v_pending_requests int;
  v_ai_uses_today int;
  v_today timestamptz;
begin
  if (select public.current_app_role()) is distinct from 'admin'::public.app_role then
    raise exception 'admin only' using errcode = '42501';
  end if;

  -- Start of the current UTC day, for the "today" and "last 7 days" map windows.
  v_today := date_trunc('day', now() at time zone 'utc') at time zone 'utc';

  select
    count(*) filter (where p.role = 'student'::public.app_role)::int,
    count(*) filter (where p.role = 'counselor'::public.app_role)::int,
    count(*) filter (where p.role = 'partner'::public.app_role)::int,
    count(*) filter (where p.role = 'admin'::public.app_role)::int
  into v_students, v_counselors, v_partners, v_admins
  from public.profiles p;

  select count(*)::int into v_quizzes from public.quiz_responses;

  select
    count(*)::int,
    count(*) filter (where created_at >= v_today)::int,
    count(*) filter (where created_at >= v_today - interval '6 days')::int
  into v_maps_total, v_maps_today, v_maps_week
  from public.career_maps;

  select
    count(*) filter (where status = 'accepted')::int,
    count(*) filter (where status = 'pending')::int
  into v_connections, v_pending_requests
  from public.intro_requests;

  select coalesce(sum(a.count), 0)::int into v_ai_uses_today
  from public.ai_usage a
  where a.day = (now() at time zone 'utc')::date;

  return jsonb_build_object(
    'usersByRole', jsonb_build_object(
      'student', v_students,
      'counselor', v_counselors,
      'partner', v_partners,
      'admin', v_admins
    ),
    'quizzes', v_quizzes,
    'maps', jsonb_build_object('total', v_maps_total, 'today', v_maps_today, 'week', v_maps_week),
    'connections', v_connections,
    'pendingRequests', v_pending_requests,
    'aiUsesToday', v_ai_uses_today
  );
end;
$$;

revoke execute on function public.admin_overview() from public, anon;
grant execute on function public.admin_overview() to authenticated;
