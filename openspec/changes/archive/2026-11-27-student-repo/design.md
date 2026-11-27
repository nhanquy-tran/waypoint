# Design

## Data model
None new; reads and writes the existing tables and functions with the caller's session.

## Contracts
- `type Result<T> = { ok: true; value: T } | { ok: false; error: "unavailable" | "not_found" | "duplicate" | "quota" | "forbidden" }`. Supabase errors map by code: `23505` → `duplicate`, `42501` → `forbidden`, `P0001` with `ai_quota_exceeded` → `quota`, anything else → `unavailable`. A thrown error is `unavailable`. Messages never leave the repo.
- `createStudentRepo(client, userId)` methods (camelCase results):
  - `profile()` → `{ email; displayName; campus; grade; language; role }` (`not_found` when no row);
  - `counts()` → `{ quizzes; mapsViewed; saved; completed; reflections; connections }` using `select("*", { count: "exact", head: true })` per table (`mapsViewed` = the user's career maps);
  - `quizAnswers()` → `QuizAnswers | null`; `saveQuizAnswers(answers)` → upsert into `quiz_responses` with `onConflict: "user_id"`;
  - `latestMap()` → `{ source; map; createdAt } | null` via `rpc("latest_career_map")`; `saveMap(source, map)` → insert into `career_maps`;
  - `activities()` → catalogue rows (`isExample`, `organisationId`) and `saved()` → `Record<activityId, status>`; `saveActivity(id)`, `setActivityStatus(id, status)`, `removeActivity(id)`;
  - `reflections()` → newest first (`order("created_at", { ascending: false })`); `addReflection(body, activityId?)`;
  - `reviewNote()` → `{ status; note } | null` from `map_reviews` where `student_id = userId`;
  - `directory()` → `rpc("linkup_directory")`; `requests()` → sent and received with the other person's display name; `sendIntro(recipient, topic, message)`, `answerIntro(id, accept)`, `introContact(id)` via the RPCs;
  - `consumeQuota(kind)` → `rpc("consume_ai_quota", { p_kind })`; `deleteAccount(confirmation)` → `rpc("delete_my_account", { confirmation })`; `updateProfile(value)` → update `profiles` where `id = userId`.
- `fake-supabase.ts`: `fakeSupabase(script)` returns an object with `from(table)` and `rpc(name, args)`; chained calls (`select`, `eq`, `order`, `upsert`, `insert`, `update`, `delete`, `maybeSingle`, `single`) are recorded and resolve to the `{ data, error, count }` configured for that table or function.

## Failure modes
Every method returns a typed error instead of throwing.

## Alternatives
Calling Supabase from each page: mapping and error handling repeated everywhere.

## ADR impact
Follows decisions 0002 (own session, RLS) and 0003.
