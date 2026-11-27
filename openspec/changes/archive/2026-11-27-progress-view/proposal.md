Depends on: #27, #78
Touches: progress-view, packages/shared/src/i18n.ts

# Progress view

Implements #79.

## Why
Students see what they have done, read their counselor's note and write reflections ("Only you can see these").

## What changes
- `apps/web/src/lib/progress/prompt.ts`: `dailyPrompt(date, locale)`.
- `apps/web/src/components/progress-view.tsx`: `ProgressView(props)`.
- New `progress.*` keys in both languages.

## Out of scope
- Saving reflections (route), the page route.
