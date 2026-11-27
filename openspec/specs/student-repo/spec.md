# student-repo Specification

## Purpose
One server-side repository for the student pages: reads and writes through the user's session, mapped to view shapes, with typed errors.

## Requirements

### Requirement: Rows are mapped to the view shapes
The repository SHALL return camelCase objects for the profile, counts, latest map, catalogue, saved statuses and reflections.

#### Scenario: profile and saved statuses
File: `apps/web/src/lib/data/student-repo.test.ts`
- **GIVEN** a fake client whose `profiles` row has `display_name` `Minh` and `grade` 10, and whose `saved_activities` rows are `a1` completed and `a2` saved
- **WHEN** `profile()` and `saved()` are called
- **THEN** they return display name `Minh`, grade 10, and `{ a1: "completed", a2: "saved" }`

#### Scenario: counts and newest reflections
File: `apps/web/src/lib/data/student-repo.test.ts`
- **GIVEN** a fake client with counts quiz 1, maps 2, saved 3, completed 1, reflections 4, accepted requests 1
- **WHEN** `counts()` and `reflections()` are called
- **THEN** counts are quizzes 1, mapsViewed 2, saved 3, completed 1, reflections 4, connections 1, and the reflections query was ordered by `created_at` descending

### Requirement: Writes use the right tables and functions
Saving quiz answers SHALL upsert on `user_id`, saving a map SHALL insert into `career_maps`, and quota, deletion and intro actions SHALL call their database functions with the documented arguments.

#### Scenario: recorded calls
File: `apps/web/src/lib/data/student-repo.test.ts`
- **GIVEN** a recording fake client
- **WHEN** `saveQuizAnswers`, `saveMap("rules", map)`, `consumeQuota("chat")` and `deleteAccount("DELETE")` are called
- **THEN** the fake recorded an upsert into `quiz_responses` with `onConflict` `user_id`, an insert into `career_maps` with source `rules`, `rpc("consume_ai_quota", { p_kind: "chat" })` and `rpc("delete_my_account", { confirmation: "DELETE" })`

### Requirement: Errors become typed results
Errors SHALL map to `duplicate` (23505), `forbidden` (42501), `quota` (`ai_quota_exceeded`) and `unavailable` (anything else or a throw), and no method SHALL throw.

#### Scenario: error mapping
File: `apps/web/src/lib/data/student-repo.test.ts`
- **GIVEN** fakes returning code `23505` for `saveActivity`, code `P0001` with message `ai_quota_exceeded` for `consumeQuota`, code `42501` for `sendIntro`, and throwing for `profile`
- **WHEN** each method is called
- **THEN** the results are `duplicate`, `quota`, `forbidden` and `unavailable`
