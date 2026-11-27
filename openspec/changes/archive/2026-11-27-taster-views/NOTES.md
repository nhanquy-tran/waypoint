# Notes: taster-views

## Summary

Implemented the try-a-subject list and the single taster page with feedback.

- `apps/web/src/components/taster-list.tsx` — `TasterList({ locale })` renders the intro, then one link per taster (in `TASTERS` order) to `/try/<id>` with the taster title and the five-minute label.
- `apps/web/src/components/taster-view.tsx` — `TasterView({ locale, id, answers = {}, checked = false })`:
  - unknown id renders `try.notFound` and a link back to `/try`;
  - otherwise a back link to `/try`, the title, the read, the three questions (choice questions as radio buttons named `<questionId>`, order questions as the items in their given order with position inputs named `<questionId>-<itemId>`), and:
    - when `checked`, `checkTaster(id, answers)` results as `try.score` with `score/3` and `try.correct` / `try.incorrect` per question;
    - always the try-at-home text and three feeling buttons (`try.feel.more` → `/activities`, `try.feel.ok`, `try.feel.no` → `/try`).
- `packages/shared/src/i18n.ts` — added `try.*` keys in English and Vietnamese.

## Scenario verification

- **English list** (`taster-list.test.tsx`): renders 12 links to `/try/…`, one to `/try/coding`, every English title, the intro and the minutes label. Passes.
- **checked with all correct in Vietnamese** (`taster-view.test.tsx`): renders the Vietnamese title/read, `3/3`, `try.correct` three times, the try-at-home text, the three feeling labels, and links to `/activities` and `/try`. Passes.
- **not checked yet**: renders every question prompt and no `try.score`. Passes.
- **unknown taster**: renders `try.notFound` and a link to `/try` without calling `checkTaster`. Passes.

`npm run check` (typecheck, lint, 230 tests) and `npm run build` both pass.

## Docs to update

None.

## Test concerns

None.
