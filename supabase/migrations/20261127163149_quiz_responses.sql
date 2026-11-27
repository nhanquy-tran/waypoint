-- Quiz responses (issue #6): each student's latest quiz answers, private to the student.
-- One row per student (user_id is the primary key); a retake upserts over it.
-- The database only checks the six keys; option values are validated by the shared validator before saving.

create table public.quiz_responses (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  answers jsonb not null,
  updated_at timestamptz not null default now(),
  constraint quiz_responses_answers_shape check (
    jsonb_typeof(answers) = 'object'
    and answers ?& array['interests', 'strengths', 'team', 'style', 'values', 'goals']
  )
);

alter table public.quiz_responses enable row level security;

create policy quiz_responses_select_own on public.quiz_responses
  for select to authenticated using (user_id = (select auth.uid()));

create policy quiz_responses_insert_own on public.quiz_responses
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy quiz_responses_update_own on public.quiz_responses
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on public.quiz_responses from anon, authenticated;
grant select on public.quiz_responses to authenticated;
grant insert (user_id, answers) on public.quiz_responses to authenticated;
grant update (answers, updated_at) on public.quiz_responses to authenticated;
grant all on public.quiz_responses to service_role;
