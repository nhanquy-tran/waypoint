-- AI usage and error monitoring (issue #139): admins see AI use per day (decision 0003) and a
-- deduplicated server error log without personal data (decision 0002). The log is written only
-- by the security-definer log_error function; admins read it, everyone else sees nothing, and
-- no one inserts, updates or deletes rows directly.

create table public.error_log (
  id bigint generated always as identity primary key,
  source text not null check (source in ('server', 'ai', 'database')),
  message text not null check (char_length(message) between 1 and 300),
  count integer not null default 1,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  unique (source, message)
);

alter table public.error_log enable row level security;

create policy error_log_select_admin on public.error_log
  for select to authenticated
  using (public.current_app_role() = 'admin'::public.app_role);

revoke all on public.error_log from anon, authenticated;
grant select on public.error_log to authenticated;
grant all on public.error_log to service_role;

-- Logs one error, deduplicated by (source, cleaned message). The service role (server) is the
-- only caller: the message is trimmed, emails and runs of 9+ digits are replaced with [removed],
-- cut to 300 characters, then upserted. Rows older than 30 days by last_seen are removed first.
-- An unknown source is refused with 22023.
create function public.log_error(p_source text, p_message text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_message text;
begin
  if p_source not in ('server', 'ai', 'database') then
    raise exception 'unknown error source' using errcode = '22023';
  end if;

  v_message := trim(p_message);
  v_message := regexp_replace(v_message, '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}', '[removed]', 'g');
  v_message := regexp_replace(v_message, '[0-9]{9,}', '[removed]', 'g');
  v_message := left(v_message, 300);

  delete from public.error_log where last_seen < now() - interval '30 days';

  insert into public.error_log (source, message, count)
  values (p_source, v_message, 1)
  on conflict (source, message) do update
    set count = public.error_log.count + 1,
        last_seen = now();
end;
$$;

revoke execute on function public.log_error(text, text) from public, anon, authenticated;
grant execute on function public.log_error(text, text) to service_role;

-- The last 14 UTC days including today, newest first, with chats, maps and distinct students per
-- day, one row per day even when empty. Admins only, otherwise 42501.
create function public.ai_usage_daily()
returns table (day date, chats bigint, maps bigint, students bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  if (select public.current_app_role()) is distinct from 'admin'::public.app_role then
    raise exception 'admin only' using errcode = '42501';
  end if;

  return query
  select
    d.day,
    coalesce(sum(a.count) filter (where a.kind = 'chat'), 0)::bigint as chats,
    coalesce(sum(a.count) filter (where a.kind = 'map'), 0)::bigint as maps,
    count(distinct a.user_id)::bigint as students
  from (select (now() at time zone 'utc')::date - i as day from generate_series(0, 13) as i) d
  left join public.ai_usage a on a.day = d.day
  group by d.day
  order by d.day desc;
end;
$$;

revoke execute on function public.ai_usage_daily() from public, anon;
grant execute on function public.ai_usage_daily() to authenticated;
