# Design

## Data model
Rows in `public.activities` (#11), all `is_example = true`:

| title | category | commitment | skills |
|---|---|---|---|
| Build a Weather Station | technology | 2 hours/week for 6 weeks | electronics, programming, data logging |
| School App Jam | technology | one weekend | programming, teamwork, presenting |
| Number Puzzles Club | academic | 1 hour/week | problem-solving, logical reasoning |
| Young Reporters Desk | arts | 2 hours/week | writing, interviewing, editing |
| Poster and Zine Studio | arts | 3 hours/week | visual design, storytelling |
| Riverbank Clean-up Survey | service | half a day monthly | field research, data collection |
| Reading Buddies | service | 1 hour/week | teaching, patience, communication |
| Model United Nations Prep | leadership | 2 hours/week | public speaking, research, negotiation |
| Student Council Projects | leadership | 2 hours/week | planning, teamwork, leadership |
| Mini Market Day | business | one-day event | budgeting, selling, teamwork |
| Lab Assistant Shadowing | academic | 2 hours/fortnight | lab safety, observation, note-taking |
| Five-a-side League Volunteer | sports | weekends for a term | organisation, coaching, fair play |

- Each row also has a one-sentence summary written by the builder (at most 200 characters).
- Idempotent: each insert is `insert ... select ... where not exists (select 1 from public.activities where title = <title>)`, so running the file twice adds nothing.

## Contracts
None new.

## Failure modes
None at runtime; a bad row fails the migration in CI.

## Alternatives
Seeding from the app on first start: hidden state; a migration is reviewed and repeatable.

## ADR impact
None.
