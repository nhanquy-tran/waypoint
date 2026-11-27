# Notes: dashboard-view (#78)

## What changed

- `apps/web/src/components/dashboard-view.tsx`: implemented `DashboardView` as a pure render.
  - Greeting uses `dashboard.greeting` plus the first word of `name`, or `dashboard.greetingNoName` when the trimmed name is empty.
  - Profile notice (`dashboard.profileNotice`, linked to `/settings`) when `state.profileComplete` is false.
  - Getting-started progress `n/5` via `gettingStarted(state)` and, when `next` is non-null, the step label linked to the mapped page (`profile` → `/settings`, `quiz` → `/discover`, `career-map` → `/career-map`, `save-activity` → `/activities`). `sign-in` (the only unmapped step) is rendered as plain text.
  - Four quick actions to `/discover`, `/career-map`, `/activities`, `/linkup`.
  - Stats: quizzes, saved, connections and the unlocked-achievement count from `unlockedAchievements(counts)`.
  - Recent achievements: the last three unlocked ids in catalogue order from the end (`unlocked.slice(-3).reverse()`), by name, or `dashboard.noAchievements`.
- `packages/shared/src/i18n.ts`: added the `dashboard.*` keys in English and Vietnamese.

## How each scenario is verified

- `new student`: render with en, name `Trần Minh`, only `signedIn` → greeting text and `Trần`, `1/5`, profile notice, no-achievements text and an `/settings` link all present.
- `student with progress in Vietnamese`: render with vi, empty name, all flags except `mapViewed`, counts quizzes 1/saved 2/connections 1/reflections 1 → `greetingNoName`, `4/5`, next step label links to `/career-map`, no profile notice, and the Vietnamese names of `first-quiz`, `saver`, `reflector`.
- `quick actions`: links to `/discover`, `/career-map`, `/activities`, `/linkup` present for any props.

## Checks

- `npm run check` passes (typecheck, lint, 214 tests).
- `npm run build` passes.

## Test concerns

None.

## Docs to update

None.
