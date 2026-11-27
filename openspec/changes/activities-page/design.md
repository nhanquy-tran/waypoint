# Design

## Data model
None new: `activities` and `saved_activities` (#11).

## Contracts
- `Activity = { id; title; summary; category; commitment; skills: string[]; isExample: boolean }`; `saved: Record<activityId, "saved" | "in_progress" | "completed">`.
- `filterActivities(activities, saved, tab: "all" | "saved" | "in_progress" | "completed", query: string)`: tab `all` keeps every activity, other tabs keep those whose saved status equals the tab; `query` is trimmed and matched case-insensitively against the title; original order kept.
- `activityAction(deps, action)` with `deps = { save(id), setStatus(id, status), remove(id) }` and `action = { kind: "save" | "status" | "remove"; id; status? }`: returns `{ ok: true }`, `{ ok: false, error: "already_saved" }` when the error has code `23505`, `{ ok: false, error: "invalid" }` for an unknown kind or a status outside the three, else `{ ok: false, error: "failed" }`.
- `ActivitiesList` renders the four tabs with counts (all, saved, in progress, completed), each filtered activity with title, summary, category, commitment, skills, an `activities.example` badge when `isExample`, and its status or a save button; when nothing matches, `activities.empty`.

## Failure modes
Action errors are codes; the page shows them in the student's language.

## Alternatives
Filtering in SQL: the catalogue is small (tens of rows); filtering in memory keeps it simple.

## ADR impact
Follows decision 0005.
