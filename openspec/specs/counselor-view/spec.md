# counselor-view Specification

## Purpose
The counselor's view of their campus and of one student.

## Requirements

### Requirement: Students can be filtered by grade and search
`filterStudents` SHALL keep students of the given grade (all when null) whose name or email contains the trimmed query, ignoring case, sorted by name.

#### Scenario: grade and search
File: `apps/web/src/lib/counselor/students.test.ts`
- **GIVEN** Minh (grade 10, `minh@school.edu.vn`), Lan (grade 11) and An (grade 10)
- **WHEN** it is filtered with grade 10 and query `  MINH `, with grade null and query `@school`, and with grade 12
- **THEN** the results are Minh; then the students whose email contains `@school`, sorted by name; then nothing

### Requirement: The cohort view shows the summary and the list
`CounselorView` SHALL show the summary numbers, top themes and interests, the filter form, and each student with status and a detail link, or the empty text.

#### Scenario: Vietnamese cohort
File: `apps/web/src/components/counselor-view.test.tsx`
- **GIVEN** locale `vi`, a summary with students 3, withMap 2, unreviewed 1, needsDiscussion 1 and top theme `business` 2, and students Minh (`needs_discussion`) and Tuan (no map)
- **WHEN** `CounselorView` is rendered
- **THEN** the text contains `3`, `business`, `t("vi", "counselor.needsDiscussion")` and `t("vi", "counselor.noMap")`, and there are links to both students' detail pages

### Requirement: The detail view offers the review form and never reflections
`StudentDetail` SHALL show themes, saved activities and the review form with the current status checked and the note filled in, and SHALL not show reflections.

#### Scenario: detail with an existing review
File: `apps/web/src/components/counselor-view.test.tsx`
- **GIVEN** locale `en`, student Minh with themes `technology`, saved activity `Reading Buddies` completed, and note `Let's talk` with status `needs_discussion`
- **WHEN** `StudentDetail` is rendered
- **THEN** the text contains `technology`, `Reading Buddies` and `Let's talk`, the `needs_discussion` radio button is checked, and the text does not contain `t("en", "progress.private")`
