Depends on: #58, #59, #60, #61, #63, #78, #79, #101, #102, #103, #119, #120
Touches: student-pages

# Student pages

Implements #121.

## Why
The views and logic exist; this connects them into working pages for signed-in students.

## What changes
- `apps/web/src/lib/actions/student.ts`: form-data actions over the repository (`saveSettingsAction`, `deleteAccountAction`, `submitQuizAction`, `activityFormAction`, `reflectionAction`, `introAction`, `answerIntroAction`, `linkupProfileAction`), each returning `{ ok; error?; redirect? }`.
- Page routes (thin, excluded from coverage): `apps/web/src/app/(app)/layout.tsx` with `AppNav`, and the student pages rendering their views. Only the settings form is wired to its action in this change.
- Tests in `apps/web/src/lib/actions/student.test.ts` with a fake repository.

## Out of scope
- Wiring the quiz, activities, reflection, LinkUp and delete-account forms to their actions, and showing action errors after a redirect: moved to #146 (the change was too large for one build).
- Staff pages (#122), visual design.
