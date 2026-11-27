-- AI daily limits (decision 0003): each student gets 30 chat messages and 3 career maps per UTC day.
-- The count lives in the database so concurrent requests cannot exceed the limit; all writes go through
-- consume_ai_quota, which fails closed. Rows are removed when the account is deleted (cascade).

create table public.ai_usage (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  kind text not null check (kind in ('chat', 'map')),
  count integer not null check (count >= 0),
  primary key (user_id, day, kind)
);

alter table public.ai_usage enable row level security;

create policy ai_usage_select_own on public.ai_usage
  for select to authenticated using (user_id = (select auth.uid()));

revoke all on public.ai_usage from anon, authenticated, service_role;
grant select on public.ai_usage to authenticated;

-- Counts one use of `chat` or `map` for the caller today (UTC) and returns the uses left after this one.
-- The conditional upsert is a single atomic statement: when the count is already at the limit the WHERE
-- clause skips the update, RETURNING yields no row and the function raises instead of over-counting.
create function public.consume_ai_quota(p_kind text) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_limit integer;
  v_remaining integer;
begin
  if v_uid is null then
    raise exception 'sign-in required' using errcode = '42501';
  end if;

  if p_kind not in ('chat', 'map') then
    raise exception 'unknown ai kind' using errcode = '22023';
  end if;

  v_limit := case p_kind when 'chat' then 30 when 'map' then 3 end;

  insert into public.ai_usage (user_id, day, kind, count)
  values (v_uid, (now() at time zone 'utc')::date, p_kind, 1)
  on conflict (user_id, day, kind) do update
    set count = public.ai_usage.count + 1
    where public.ai_usage.count < v_limit
  returning v_limit - public.ai_usage.count into v_remaining;

  if v_remaining is null then
    raise exception 'ai_quota_exceeded' using errcode = 'P0001';
  end if;

  return v_remaining;
end;
$$;

revoke execute on function public.consume_ai_quota(text) from public, anon;
grant execute on function public.consume_ai_quota(text) to authenticated, service_role;

-- How much of today's quota the caller has left, always one row per kind (chat first, then map).
create function public.ai_quota_remaining()
returns table (kind text, remaining integer)
language sql stable security invoker set search_path = '' as $$
  select k.kind, k.max_uses - coalesce(u.count, 0) as remaining
  from (values ('chat'::text, 30), ('map'::text, 3)) as k(kind, max_uses)
  left join public.ai_usage u
    on u.kind = k.kind
   and u.user_id = (select auth.uid())
   and u.day = (now() at time zone 'utc')::date
  order by k.kind;
$$;

revoke execute on function public.ai_quota_remaining() from public, anon;
grant execute on function public.ai_quota_remaining() to authenticated;
