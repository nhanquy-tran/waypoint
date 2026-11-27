Depends on: #121
Touches: student-forms

# Wire student page forms

Implements #146.

## Why
The student actions exist and are tested (#121), but only settings is wired. Students must be able to submit the quiz, track activities, write reflections, use LinkUp and delete their account from the pages.

## What changes
- `apps/web/src/lib/actions/redirects.ts`: `resultRedirect(page, result)` and `readFlash(searchParams)`.
- Server actions in the pages that call the existing actions and redirect with `resultRedirect`: discover (submit quiz), activities (save, status, remove), progress (reflection), linkup (intro, answer, profile), settings (delete account; show field errors).
- Tests in `apps/web/src/lib/actions/redirects.test.ts`.

## Out of scope
- New actions, client-side interactivity, staff pages.
