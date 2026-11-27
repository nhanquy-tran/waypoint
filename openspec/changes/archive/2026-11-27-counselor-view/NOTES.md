# Notes

## Summary

Implemented the counselor view (pure render) from the `counselor-view` delta.

- `apps/web/src/lib/counselor/students.ts`: `filterStudents(students, grade, query)` filters by grade (all when `null`), matches the trimmed query against name or email ignoring case, and sorts by name then id.
- `apps/web/src/components/counselor-view.tsx`: `CounselorView` renders the summary counts, top themes/interests, the grade + search filter form, and the filtered student list with map/review status and detail links (empty state uses `counselor.noStudents`). `StudentDetail` renders themes, saved activities with status, and the review form (two status radios, the current one checked, note textarea max 1000 pre-filled, save button); reflections are never rendered.
- `packages/shared/src/i18n.ts`: added `counselor.*` keys in both English and Vietnamese.

## Scenario verification

- `filterStudents` grade and search: `apps/web/src/lib/counselor/students.test.ts` passes.
- Vietnamese cohort view and detail review form: `apps/web/src/components/counselor-view.test.tsx` passes.
- `npm run check` (typecheck + lint + 237 tests) and `npm run build` both pass.

## Test concerns

None.

## Docs to update

None.
