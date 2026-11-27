# achievements Specification

## Purpose
Decides which achievements a student has unlocked from counts of what they have done.

## Requirements

### Requirement: Achievements unlock at fixed thresholds
`unlockedAchievements` SHALL return, in catalogue order, `first-quiz` for at least one quiz, `map-explorer` for at least one viewed map, `saver` for at least one saved activity, `finisher` for at least one completed activity, `reflector` for at least one reflection and `deep-thinker` for at least five.

#### Scenario: a new student
File: `packages/shared/src/achievements.test.ts`
- **GIVEN** all counts 0
- **WHEN** `unlockedAchievements` is called
- **THEN** it returns an empty list

#### Scenario: an active student
File: `packages/shared/src/achievements.test.ts`
- **GIVEN** quizzes 1, mapsViewed 2, saved 3, completed 0, reflections 5
- **WHEN** `unlockedAchievements` is called
- **THEN** it returns `first-quiz`, `map-explorer`, `saver`, `reflector`, `deep-thinker`

#### Scenario: bad counts are zero
File: `packages/shared/src/achievements.test.ts`
- **GIVEN** quizzes -1, reflections 4.5 and no other counts
- **WHEN** `unlockedAchievements` is called
- **THEN** it returns an empty list

### Requirement: Every achievement is named in both languages
Each entry in `ACHIEVEMENTS` SHALL have a non-empty English and Vietnamese name.

#### Scenario: names
File: `packages/shared/src/achievements.test.ts`
- **GIVEN** `ACHIEVEMENTS`
- **WHEN** it is read
- **THEN** there are six entries, `reflector` is named `Reflector` in English, and no name is empty
