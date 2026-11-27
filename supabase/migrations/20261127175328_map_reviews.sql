-- Counselor map reviews (issue #37): one review per student, upserted by their counselor,
-- with a note the student can read. The review survives the counselor's account (counselor_id
-- is set null), so the student keeps what they were told.

create table public.map_reviews (
  student_id uuid primary key references public.profiles (id) on delete cascade,
  counselor_id uuid references public.profiles (id) on delete set null,
  status text not null check (status in ('reviewed', 'needs_discussion')),
  note text not null default '' check (char_length(note) <= 1000),
  updated_at timestamptz not null default now()
);

alter table public.map_reviews enable row level security;

-- A student reads only their own review.
create policy map_reviews_select_own on public.map_reviews
  for select to authenticated
  using (student_id = (select auth.uid()));

-- A counselor reads the reviews of students on their own campus. Fails closed when
-- current_campus() is null.
create policy map_reviews_select_campus_counselor on public.map_reviews
  for select to authenticated
  using (
    public.current_app_role() = 'counselor'::public.app_role
    and public.current_campus() is not null
    and exists (
      select 1 from public.profiles p
      where p.id = map_reviews.student_id
        and p.role = 'student'::public.app_role
        and p.campus = public.current_campus()
    )
  );

-- A counselor upserts one review per student of their own campus, recording their own id.
create policy map_reviews_insert_campus_counselor on public.map_reviews
  for insert to authenticated
  with check (
    public.current_app_role() = 'counselor'::public.app_role
    and public.current_campus() is not null
    and exists (
      select 1 from public.profiles p
      where p.id = map_reviews.student_id
        and p.role = 'student'::public.app_role
        and p.campus = public.current_campus()
    )
    and counselor_id = (select auth.uid())
  );

create policy map_reviews_update_campus_counselor on public.map_reviews
  for update to authenticated
  using (
    public.current_app_role() = 'counselor'::public.app_role
    and public.current_campus() is not null
    and exists (
      select 1 from public.profiles p
      where p.id = map_reviews.student_id
        and p.role = 'student'::public.app_role
        and p.campus = public.current_campus()
    )
  )
  with check (
    public.current_app_role() = 'counselor'::public.app_role
    and public.current_campus() is not null
    and exists (
      select 1 from public.profiles p
      where p.id = map_reviews.student_id
        and p.role = 'student'::public.app_role
        and p.campus = public.current_campus()
    )
    and counselor_id = (select auth.uid())
  );

revoke all on public.map_reviews from anon, authenticated;
grant select on public.map_reviews to authenticated;
grant insert (student_id, counselor_id, status, note) on public.map_reviews to authenticated;
grant update (counselor_id, status, note, updated_at) on public.map_reviews to authenticated;
grant all on public.map_reviews to service_role;
