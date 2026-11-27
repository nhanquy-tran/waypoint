# activities-page Specification

## Purpose
The activities page: browse and search the catalogue, see examples, and track saved activities by status.

## Requirements

### Requirement: Tabs and search filter the list
`filterActivities` SHALL keep all activities on the `all` tab and only those with the matching saved status on the other tabs, and SHALL keep only titles containing the trimmed query, ignoring case, in the original order.

#### Scenario: tabs and search
File: `apps/web/src/lib/activities/view.test.ts`
- **GIVEN** activities `Number Puzzles Club`, `Reading Buddies` and `School App Jam`, with Reading Buddies `completed` and School App Jam `saved`
- **WHEN** it is filtered by tab `all` with query `  club `, by tab `completed`, and by tab `in_progress`
- **THEN** the results are `Number Puzzles Club`, then `Reading Buddies`, then nothing

### Requirement: Actions report clear errors
`activityAction` SHALL return `already_saved` for a duplicate save (code 23505), `invalid` for an unknown kind or status, and `failed` for other errors.

#### Scenario: action outcomes
File: `apps/web/src/lib/activities/view.test.ts`
- **GIVEN** fakes where `save` rejects with code `23505` and `remove` rejects with another error
- **WHEN** a save, a status change to `done`, a status change to `completed`, and a remove are run
- **THEN** the results are `already_saved`, `invalid`, ok, and `failed`

### Requirement: The list shows examples, statuses and counts
`ActivitiesList` SHALL show the four tabs with counts, each activity with an example badge when it is an example, its status or a save button, and the empty text when nothing matches.

#### Scenario: Vietnamese list
File: `apps/web/src/components/activities-list.test.tsx`
- **GIVEN** locale `vi`, the three activities above all marked as examples, the same saved statuses, tab `all` and no query
- **WHEN** `ActivitiesList` is rendered
- **THEN** the text contains all three titles, `t("vi", "activities.example")` three times, and the counts 3, 1, 0 and 1 for all, saved, in progress and completed

#### Scenario: nothing matches
File: `apps/web/src/components/activities-list.test.tsx`
- **GIVEN** the query `zzz`
- **WHEN** `ActivitiesList` is rendered in English
- **THEN** the text contains `t("en", "activities.empty")`
