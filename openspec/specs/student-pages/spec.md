# student-pages Specification

## Purpose
Server actions behind the student pages: form data in, repository calls, typed results out.

## Requirements

### Requirement: Settings and deletion actions
`saveSettingsAction` SHALL validate and save the profile from form data, and `deleteAccountAction` SHALL delete only on `DELETE` and then redirect home.

#### Scenario: settings and delete
File: `apps/web/src/lib/actions/student.test.ts`
- **GIVEN** a fake repository
- **WHEN** settings are posted with display name ` Minh `, campus `Times City`, grade `10`, language `vi`; then with grade `13`; then delete is posted with `DELETE`
- **THEN** `updateProfile` received display name `Minh` and grade 10, the second result has field error `grade: invalid`, and the delete result is ok with redirect `/`

### Requirement: Submitting the quiz ends on the career map
`submitQuizAction` SHALL parse the answers, save them, generate a map and redirect to `/career-map`, and SHALL report `invalid` for unreadable answers.

#### Scenario: submit with the rule-based fallback
File: `apps/web/src/lib/actions/student.test.ts`
- **GIVEN** a fake repository whose `consumeQuota` returns the quota error and valid answers as JSON
- **WHEN** `submitQuizAction` is called
- **THEN** the answers were saved, `saveMap` received source `rules`, and the result redirects to `/career-map`

#### Scenario: unreadable answers
File: `apps/web/src/lib/actions/student.test.ts`
- **GIVEN** the field `answers` set to `not json`
- **WHEN** `submitQuizAction` is called
- **THEN** the result is `invalid` and nothing was saved

### Requirement: Reflection and LinkUp actions check lengths before writing
The reflection, intro and LinkUp profile actions SHALL refuse out-of-range input without calling the repository, and SHALL pass trimmed values otherwise.

#### Scenario: limits
File: `apps/web/src/lib/actions/student.test.ts`
- **GIVEN** a fake repository
- **WHEN** a reflection of three spaces, an intro with an 81-character topic, a LinkUp profile with nine interests, and a LinkUp profile with interests ` coding , , design ` are posted
- **THEN** the first three return `invalid` without repository calls, and the last saves interests `coding`, `design`

### Requirement: Actions never throw
When the repository returns an error or throws, every action SHALL return `ok: false` with an error code.

#### Scenario: repository down
File: `apps/web/src/lib/actions/student.test.ts`
- **GIVEN** a repository whose methods all return `unavailable`
- **WHEN** a valid reflection and a valid activity save are posted
- **THEN** both results are `ok: false`
