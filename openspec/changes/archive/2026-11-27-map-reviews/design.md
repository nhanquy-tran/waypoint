# Design

## Data model
`public.map_reviews (student_id uuid primary key references public.profiles (id) on delete cascade, counselor_id uuid references public.profiles (id) on delete set null, status text not null check (status in ('reviewed', 'needs_discussion')), note text not null default '' check (char_length(note) <= 1000), updated_at timestamptz not null default now())`.
- One row per student, upserted by counselors. If the counselor's account is deleted, the review and note stay (counselor_id becomes null): the student keeps what they were told.
- RLS enabled. Policies for authenticated:
  - select: `student_id = (select auth.uid())` (the student reads their own), or the counselor rule below.
  - insert and update: `public.current_app_role() = 'counselor'` and the student is a `student` on `public.current_campus()` (same `exists` as #36), `with check` the same plus `counselor_id = (select auth.uid())`.
- Grants to authenticated: `select`, `insert (student_id, counselor_id, status, note)`, `update (counselor_id, status, note, updated_at)`. No delete.

## Contracts
Status values `reviewed`, `needs_discussion` for the counselor page; the note for the student's progress page.

## Failure modes
Other campus or not a counselor: 42501 or no row. Bad status or long note: 23514.

## Alternatives
A review history table: not needed for the pilot; one current review is what the pages show.

## ADR impact
Follows decision 0004.
