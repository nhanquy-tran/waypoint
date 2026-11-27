# Design

## Data model
None.

## Contracts
- `Student = { id; displayName; email; grade: number | null; themes: string[]; hasMap: boolean; review: "reviewed" | "needs_discussion" | null; saved: number; completed: number }`.
- `filterStudents(students, grade: number | null, query: string)`: keeps the grade when given; the trimmed query matches name or email, ignoring case; sorted by name then id.
- `CounselorView({ locale, summary, students, grade, query })`: summary numbers (students, with map, unreviewed, needs discussion) and the top themes and interests with counts (`summary` is the `counselor_cohort_summary` result, #81); a filter form (grade select 6–12 plus all, search input `q`); the filtered list with name, grade, themes, map status (`counselor.noMap`, `counselor.unreviewed`, `counselor.reviewed`, `counselor.needsDiscussion`), saved and completed counts, and a link to `/counselor/students/<id>`; empty → `counselor.noStudents`.
- `StudentDetail({ locale, student, savedActivities: { title; status }[], note })`: themes, saved activities with status, and a review form with the two statuses as radio buttons (current one checked), a note textarea (max 1000, pre-filled) and a save button. Reflections are never shown (they are private).

## Failure modes
None: pure render.

## Alternatives
Server-side filtering: the campus list is small enough for the page.

## ADR impact
Follows decisions 0002 and 0004.
