Depends on: #58, #59, #60, #61, #63, #78, #79, #101, #102, #103, #119, #120
Touches: student-pages

# Student pages

Implements #121.

## Why
The views and logic exist; this connects them into working pages for signed-in students.

## What changes
- `apps/web/src/lib/actions/student.ts`: form-data actions over the repository (`saveSettingsAction`, `deleteAccountAction`, `submitQuizAction`, `activityFormAction`, `reflectionAction`, `introAction`, `answerIntroAction`, `linkupProfileAction`), each returning `{ ok; error?; redirect? }`.
- Page routes (thin, excluded from coverage): `apps/web/src/app/(app)/layout.tsx` with `AppNav`, and `dashboard`, `discover`, `career-map`, `try`, `try/[id]`, `activities`, `progress`, `linkup`, `settings` pages.
- Tests in `apps/web/src/lib/actions/student.test.ts` with a fake repository.

## Out of scope
- Staff pages (#122), visual design.
