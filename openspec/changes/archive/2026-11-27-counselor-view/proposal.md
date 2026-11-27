Depends on: #36, #37, #81, #103
Touches: counselor-view, packages/shared/src/i18n.ts

# Counselor view

Implements #104.

## Why
Counselors follow their campus: the summary, a filterable student list, and each student's themes, saved activities and the review form.

## What changes
- `apps/web/src/lib/counselor/students.ts`: `filterStudents(students, grade, query)`.
- `apps/web/src/components/counselor-view.tsx`: `CounselorView(props)` and `StudentDetail(props)`.
- New `counselor.*` keys in both languages.

## Out of scope
- Loading data, saving reviews (route), exports.
