# Design

## Data model
None.

## Contracts
- `AdminView`: `overview` is the `admin_overview()` result (#83). Shows users by role, quizzes, maps (total, today, week), connections, pending requests and AI uses today; a filter form (search `q`, role select with all and the four roles); the users `{ id; displayName; email; role }[]` filtered by role and by name or email containing the trimmed query (ignoring case), each with a role-change form (select named `role` with the current role selected, hidden `userId`, button `admin.changeRole`); empty → `admin.noUsers`.
- `PartnerView`: when `organisation` is null, `partner.createIntro` and an empty form; otherwise the form pre-filled (name max 80, logo emoji max 8, blurb max 300, contact email, website starting with `https://`). Then the stats rows `{ activityId; title; saved; completed; students }` (#82) with a completion percentage `round(100 * completed / saved)` (0 when saved is 0), or `partner.noActivities`, and the line `partner.anonymous` (counts only, never who).

## Failure modes
None: pure render.

## Alternatives
One combined staff page: different audiences and permissions; separate views are clearer.

## ADR impact
Follows decisions 0002 and 0004.
