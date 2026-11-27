# Design

## Data model
No new table.

## Contracts
`counselor_cohort_summary(p_grade smallint default null) returns jsonb` (`language plpgsql stable security definer set search_path = ''`; revoke from public and anon; grant to authenticated):
- caller must have role `counselor` and a campus, else errcode `42501`;
- cohort: profiles with role `student` on the caller's campus, and grade `p_grade` when given;
- result `{ "students": n, "withMap": n, "unreviewed": n, "needsDiscussion": n, "topThemes": [{ "id": text, "count": n }], "topInterests": [{ "id": text, "count": n }] }`:
  - `withMap`: cohort students with at least one career map;
  - `unreviewed`: of those, students with no `map_reviews` row;
  - `needsDiscussion`: cohort students whose review status is `needs_discussion`;
  - `topThemes`: theme ids from each student's latest map (`map -> 'themes' -> i ->> 'id'`), counted once per student, top 5 by count desc then id asc;
  - `topInterests`: ids in `quiz_responses.answers -> 'interests'`, top 5 the same way;
- empty lists are `[]`, counts are 0.

## Failure modes
Not a counselor or no campus: 42501. Malformed stored JSON is skipped (`jsonb_typeof` checks), never an error.

## Alternatives
Computing in the page from raw rows: hits the 1000-row limit and exposes more data than needed.

## ADR impact
Follows decision 0004.
