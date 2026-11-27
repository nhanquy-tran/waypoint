# Notes

## Summary

Wired the student page forms to the existing `lib/actions/student.ts` actions through the new `redirects` helpers.

- `apps/web/src/lib/actions/redirects.ts`: implemented `resultRedirect` (success follows an action redirect, else `?ok=1`; failure carries `error` and `field_<name>` codes sorted by field name; a page not starting with `/` becomes `/dashboard`) and `readFlash` (first value of repeated params, only codes matching `^[a-z_]{1,40}$`).
- Each student page now posts to an inline `"use server"` action that rebuilds the repository, calls the matching action, then `redirect(resultRedirect(page, result))`, and reads `readFlash(searchParams)` back into the view:
  - discover → `submitQuizAction`; the quiz form carries the saved answers as a hidden JSON field and `QuizView` shows `map_failed` with a retry button.
  - activities → `activityFormAction`; the save button binds the activity id to the action so no id is rendered into the HTML.
  - progress → `reflectionAction`.
  - linkup → `introAction`, `answerIntroAction`, `linkupProfileAction`.
  - settings → `saveSettingsAction` (field errors) and `deleteAccountAction` (confirmation; success redirects home).
- Views accept optional action and error props and render short bilingual messages from the dictionary; new keys were added to `packages/shared/src/i18n.ts` in both locales.

## Verification

- `resultRedirect` success/failure scenarios are covered by `apps/web/src/lib/actions/redirects.test.ts` (all 3 tests pass).
- `npm run check` passes: typecheck, lint, and all 294 unit tests.
- `npm run build` passes.

## Docs to update

None.
