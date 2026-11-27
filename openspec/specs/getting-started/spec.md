# getting-started Specification

## Purpose
Computes the five getting-started steps, how many are done and the next one.

## Requirements

### Requirement: Steps, count and next step
`gettingStarted` SHALL return the five steps in order with their done flags, the number done, a total of 5, and the first step not done as `next`, or `null` when all are done.

#### Scenario: just signed in
File: `packages/shared/src/checklist.test.ts`
- **GIVEN** only `signedIn` is true
- **WHEN** `gettingStarted` is called
- **THEN** `doneCount` is 1, `total` is 5 and `next` is `profile`

#### Scenario: steps done out of order
File: `packages/shared/src/checklist.test.ts`
- **GIVEN** `signedIn`, `quizDone` and `activitySaved` are true and the others false
- **WHEN** `gettingStarted` is called
- **THEN** `doneCount` is 3, `next` is `profile`, and the `quiz` step is done while `career-map` is not

#### Scenario: all done
File: `packages/shared/src/checklist.test.ts`
- **GIVEN** every flag is true
- **WHEN** `gettingStarted` is called
- **THEN** `doneCount` is 5 and `next` is `null`

### Requirement: Step labels in both languages
Every step SHALL have a non-empty English and Vietnamese label.

#### Scenario: labels
File: `packages/shared/src/checklist.test.ts`
- **GIVEN** `STEPS`
- **WHEN** it is read
- **THEN** there are five steps in the order `sign-in`, `profile`, `quiz`, `career-map`, `save-activity`, and no label is empty
