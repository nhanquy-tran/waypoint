# dashboard-view Specification

## Purpose
The student dashboard: greeting, getting-started progress and next step, quick actions, stats and recent achievements.

## Requirements

### Requirement: The dashboard shows progress and the next step
`DashboardView` SHALL greet the student by first name, show `n/5` getting-started progress and link the next step, and show a profile notice when the profile is incomplete.

#### Scenario: new student
File: `apps/web/src/components/dashboard-view.test.tsx`
- **GIVEN** locale `en`, name `Trần Minh`, only `signedIn` true and all counts 0
- **WHEN** `DashboardView` is rendered
- **THEN** the text contains `Trần`, `1/5`, `t("en", "dashboard.profileNotice")` and `t("en", "dashboard.noAchievements")`, and there is a link to `/settings`

#### Scenario: student with progress in Vietnamese
File: `apps/web/src/components/dashboard-view.test.tsx`
- **GIVEN** locale `vi`, an empty name, every flag true except `mapViewed`, and counts quizzes 1, saved 2, connections 1, reflections 1
- **WHEN** `DashboardView` is rendered
- **THEN** the text contains `t("vi", "dashboard.greetingNoName")` and `4/5`, the next step links to `/career-map`, there is no profile notice, and the Vietnamese names of `first-quiz`, `saver` and `reflector` appear

### Requirement: Quick actions are always there
The dashboard SHALL link to `/discover`, `/career-map`, `/activities` and `/linkup`.

#### Scenario: quick actions
File: `apps/web/src/components/dashboard-view.test.tsx`
- **GIVEN** any props
- **WHEN** `DashboardView` is rendered
- **THEN** the markup has links to the four pages
