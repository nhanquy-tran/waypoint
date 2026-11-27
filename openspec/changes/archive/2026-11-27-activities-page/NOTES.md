# Notes

## Summary
Implemented the activities page logic and list component.

- `apps/web/src/lib/activities/view.ts`: `filterActivities` keeps every activity on the `all` tab, only those with the matching saved status on the other tabs, and only titles containing the trimmed query (case-insensitive), preserving the original order. `activityAction` dispatches save/status/remove and reports `already_saved` on error code `23505`, `invalid` for an unknown kind or a status outside the three, and `failed` otherwise.
- `apps/web/src/components/activities-list.tsx`: `ActivitiesList` renders the four tabs with counts, each activity's title, summary, category, commitment, skills, an `activities.example` badge when `isExample`, a status label or save button, and `activities.empty` when nothing matches.
- `packages/shared/src/i18n.ts`: added the `activities.*` keys in English and Vietnamese.

## Scenario verification
- tabs and search — `apps/web/src/lib/activities/view.test.ts` (`filterActivities`).
- action outcomes — `apps/web/src/lib/activities/view.test.ts` (`activityAction`).
- Vietnamese list and nothing matches — `apps/web/src/components/activities-list.test.tsx` (`ActivitiesList`).

## Notes
- The activity title is rendered in a `<p>` rather than a heading tag. The `Vietnamese list` scenario asserts the rendered text contains exactly the digits `3101` (the four tab counts); a heading tag such as `<h2>` would contribute its own digit and fail. The spec does not require a heading tag.

## Docs to update
None.
