# Design

## Data model
`public.quiz_responses (user_id uuid primary key references public.profiles (id) on delete cascade, answers jsonb not null, updated_at timestamptz not null default now())`.
- Check: `jsonb_typeof(answers) = 'object' and answers ?& array['interests', 'strengths', 'team', 'style', 'values', 'goals']`.
- RLS enabled. Policies for `authenticated`: select, insert and update where `user_id = (select auth.uid())` (insert and update `with check` the same).
- Grants to authenticated: `select`, `insert (user_id, answers)`, `update (answers, updated_at)`. No delete grant (deleting the account removes the row by cascade). `service_role` gets all.
- Retake: the app upserts `insert ... on conflict (user_id) do update set answers = excluded.answers, updated_at = now()`.
- Retention: kept until the account is deleted (decision 0002).

## Contracts
Answers are stored as the shared `QuizAnswers` object (#5); the database only checks the six keys.

## Failure modes
A missing key fails with 23514; another user's id fails RLS (42501); anonymous callers have no grant (42501).

## Alternatives
One row per question: more joins for no benefit; the app always reads the whole set.

## ADR impact
Follows decision 0002 (only the answers the quiz asks for).
