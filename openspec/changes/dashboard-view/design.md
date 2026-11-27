# Design

## Data model
None.

## Contracts
- Props: `locale`; `name` (display name, may be empty); `state` (the `gettingStarted` input, #28); `counts = { quizzes; mapsViewed; saved; completed; reflections; connections }`.
- Renders:
  - greeting `dashboard.greeting` with the first word of the name, or `dashboard.greetingNoName` when empty;
  - when `state.profileComplete` is false, a notice `dashboard.profileNotice` with a link to `/settings`;
  - progress `n/5` from `gettingStarted(state)` and, when `next` is not null, the next step's label with a link (`profile` → `/settings`, `quiz` → `/discover`, `career-map` → `/career-map`, `save-activity` → `/activities`);
  - four quick actions linking to `/discover`, `/career-map`, `/activities`, `/linkup`;
  - stats: quizzes, saved, connections and the number of unlocked achievements (`unlockedAchievements`, #27);
  - up to three most recent unlocked achievements by name in catalogue order from the end, or `dashboard.noAchievements`.

## Failure modes
None: pure render.

## Alternatives
Separate widgets per section: more files for one page.

## ADR impact
Follows decision 0005.
