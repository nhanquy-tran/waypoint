-- Gate fix (review of #122): the counselor page aggregated whole tables in TypeScript, which breaks past
-- PostgREST's 1000-row limit. One row per student of the counselor's campus, aggregated here.
create function public.counselor_students(p_grade smallint default null)
returns table (
  id uuid, display_name text, email text, grade smallint,
  themes text[], has_map boolean, review text, saved bigint, completed bigint
)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_campus text;
begin
  if public.current_app_role() is distinct from 'counselor' then
    raise exception 'counselor access required' using errcode = '42501';
  end if;
  v_campus := public.current_campus();
  if v_campus is null then
    raise exception 'counselor campus required' using errcode = '42501';
  end if;
  return query
  select p.id, p.display_name, p.email, p.grade,
    coalesce((
      select array_agg(t ->> 'id' order by ord)
      from jsonb_array_elements(case when jsonb_typeof(lm.map -> 'themes') = 'array' then lm.map -> 'themes' else '[]'::jsonb end)
        with ordinality as e(t, ord)
      where jsonb_typeof(t) = 'object' and t ? 'id'
    ), '{}'::text[]),
    lm.user_id is not null,
    r.status,
    (select count(*) from public.saved_activities s where s.user_id = p.id),
    (select count(*) from public.saved_activities s where s.user_id = p.id and s.status = 'completed')
  from public.profiles p
  left join lateral (
    select m.user_id, m.map from public.career_maps m
    where m.user_id = p.id order by m.created_at desc, m.id desc limit 1
  ) lm on true
  left join public.map_reviews r on r.student_id = p.id
  where p.role = 'student' and p.campus = v_campus and (p_grade is null or p.grade = p_grade)
  order by p.display_name, p.id
  limit 500;
end;
$$;
revoke execute on function public.counselor_students(smallint) from public, anon;
grant execute on function public.counselor_students(smallint) to authenticated;
