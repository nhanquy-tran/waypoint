-- Cohort summary (issue #81): a counselor's campus at a glance, aggregated in SQL
-- (decision 0004, platform notes: PostgREST row limit). One security-definer function
-- returns counts plus the top themes and interests; the caller must be a counselor
-- with a campus, otherwise it fails closed with 42501.

create function public.counselor_cohort_summary(p_grade smallint default null)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_role public.app_role;
  v_campus text;
  v_students int;
  v_with_map int;
  v_unreviewed int;
  v_needs_discussion int;
  v_top_themes jsonb;
  v_top_interests jsonb;
begin
  select p.role, p.campus into v_role, v_campus
  from public.profiles p
  where p.id = (select auth.uid());

  if v_role is distinct from 'counselor'::public.app_role or v_campus is null then
    raise exception 'a counselor with a campus is required' using errcode = '42501';
  end if;

  -- Cohort: students on the caller's campus, optionally one grade.
  select count(*)::int into v_students
  from public.profiles p
  where p.role = 'student'::public.app_role
    and p.campus = v_campus
    and (p_grade is null or p.grade = p_grade);

  select count(*)::int into v_with_map
  from public.profiles p
  where p.role = 'student'::public.app_role
    and p.campus = v_campus
    and (p_grade is null or p.grade = p_grade)
    and exists (select 1 from public.career_maps m where m.user_id = p.id);

  select count(*)::int into v_unreviewed
  from public.profiles p
  where p.role = 'student'::public.app_role
    and p.campus = v_campus
    and (p_grade is null or p.grade = p_grade)
    and exists (select 1 from public.career_maps m where m.user_id = p.id)
    and not exists (select 1 from public.map_reviews r where r.student_id = p.id);

  select count(*)::int into v_needs_discussion
  from public.profiles p
  where p.role = 'student'::public.app_role
    and p.campus = v_campus
    and (p_grade is null or p.grade = p_grade)
    and exists (select 1 from public.map_reviews r where r.student_id = p.id and r.status = 'needs_discussion');

  -- Top themes: each student's latest map counts once per theme id, top five by count desc then id asc.
  select coalesce(
    (
      select jsonb_agg(jsonb_build_object('id', g.id, 'count', g.cnt) order by g.cnt desc, g.id asc)
      from (
        select t.theme ->> 'id' as id, count(distinct lm.user_id)::int as cnt
        from (
          select distinct on (m.user_id) m.user_id, m.map
          from public.career_maps m
          where exists (
            select 1 from public.profiles p
            where p.id = m.user_id
              and p.role = 'student'::public.app_role
              and p.campus = v_campus
              and (p_grade is null or p.grade = p_grade)
          )
          order by m.user_id, m.created_at desc, m.id desc
        ) lm
        cross join lateral jsonb_array_elements(lm.map -> 'themes') as t(theme)
        where jsonb_typeof(t.theme) = 'object' and t.theme ->> 'id' is not null
        group by t.theme ->> 'id'
        order by cnt desc, id asc
        limit 5
      ) g
    ),
    '[]'::jsonb
  ) into v_top_themes;

  -- Top interests: ids in quiz answers, one per student, top five the same way. Non-array
  -- interests are filtered before the lateral so malformed rows are skipped, never an error.
  select coalesce(
    (
      select jsonb_agg(jsonb_build_object('id', g.id, 'count', g.cnt) order by g.cnt desc, g.id asc)
      from (
        select e.interest #>> '{}' as id, count(distinct s.user_id)::int as cnt
        from (
          select q.user_id, q.answers
          from public.quiz_responses q
          where exists (
            select 1 from public.profiles p
            where p.id = q.user_id
              and p.role = 'student'::public.app_role
              and p.campus = v_campus
              and (p_grade is null or p.grade = p_grade)
          )
          and jsonb_typeof(q.answers -> 'interests') = 'array'
        ) s
        cross join lateral jsonb_array_elements(s.answers -> 'interests') as e(interest)
        where jsonb_typeof(e.interest) = 'string' and e.interest #>> '{}' is not null
        group by e.interest #>> '{}'
        order by cnt desc, id asc
        limit 5
      ) g
    ),
    '[]'::jsonb
  ) into v_top_interests;

  return jsonb_build_object(
    'students', v_students,
    'withMap', v_with_map,
    'unreviewed', v_unreviewed,
    'needsDiscussion', v_needs_discussion,
    'topThemes', v_top_themes,
    'topInterests', v_top_interests
  );
end;
$$;

revoke execute on function public.counselor_cohort_summary(smallint) from public, anon;
grant execute on function public.counselor_cohort_summary(smallint) to authenticated;
