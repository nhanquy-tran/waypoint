# quiz-responses Specification

## Purpose
Stores each student's latest quiz answers, private to the student.

## Requirements

### Requirement: One answer set per student, replaced on retake
A student SHALL be able to save their answers and replace them by upsert, keeping one row with the new answers and a later `updated_at`.

#### Scenario: save then retake
File: `supabase/tests/quiz-responses.test.ts`
- **GIVEN** student Minh
- **WHEN** Minh inserts answers with interests `["coding"]`, then upserts answers with interests `["music"]`
- **THEN** Minh has exactly one row and its interests are `["music"]`

### Requirement: Answers must have all six questions
The database SHALL reject answers that are not a JSON object with the keys interests, strengths, team, style, values and goals, with SQLSTATE 23514.

#### Scenario: missing key
File: `supabase/tests/quiz-responses.test.ts`
- **GIVEN** student Minh
- **WHEN** Minh inserts answers without `goals`, and then answers that are a JSON array
- **THEN** both fail with SQLSTATE 23514

### Requirement: Answers are private
Students SHALL read and write only their own row; anonymous callers SHALL not read or write any.

#### Scenario: another student and an anonymous caller
File: `supabase/tests/quiz-responses.test.ts`
- **GIVEN** Minh has saved answers
- **WHEN** Lan selects all quiz responses, Lan inserts a row with Minh's user id, and an anonymous caller selects all quiz responses
- **THEN** Lan sees no rows, Lan's insert fails with SQLSTATE 42501, and the anonymous select fails with 42501 or returns no rows

#### Scenario: deleting the account removes the answers
File: `supabase/tests/quiz-responses.test.ts`
- **GIVEN** Minh has saved answers
- **WHEN** Minh's user is deleted from `auth.users` as the service role
- **THEN** no quiz response row remains for Minh
