# Notes — student-repo (#120)

## Summary

Implemented the student data repository and its recording fake client.

- `apps/web/src/lib/data/student-repo.ts`: `createStudentRepo(client, userId)` with all 22 methods from the design. Reads rely on the caller's session (RLS); writes set `user_id`/`student_id` explicitly and call the documented RPCs. Every method returns a typed `Result` — errors map `23505` → `duplicate`, `42501` → `forbidden`, `P0001` + `ai_quota_exceeded` → `quota`, anything else (or a throw) → `unavailable`; no method throws.
- `apps/web/src/lib/data/fake-supabase.ts`: `fakeSupabase(script)` records every `from(...)` chain and `rpc(...)` call and resolves each to the configured `{ data, error, count }`. `eq` filters accumulate and are matched against `when` overrides (subset match, first win). Terminal methods (`insert`/`upsert`/`maybeSingle`/`single`) and the awaited builder resolve through `PromiseLike`, and `update`/`delete` stay chainable so the repo can filter by `eq`.

`requests()` resolves the other person's display name via `rpc("linkup_directory")` — the only existing path that returns other students' names under RLS — and returns rows with `otherName` and a `direction` field.

## Scenario verification

- **profile and saved statuses** — `profile()` maps the `profiles` row to `displayName`/`grade` and `saved()` maps `saved_activities` rows to `{ a1: "completed", a2: "saved" }`.
- **counts and newest reflections** — `counts()` issues `select("*", { count: "exact", head: true })` per table (plus a `status = completed` count for `completed`); `reflections()` orders by `created_at` descending and returns rows in the fake's configured order.
- **recorded calls** — verified the `quiz_responses` upsert carries `onConflict: "user_id"`, the `career_maps` insert carries `source`, and `consume_ai_quota`/`delete_my_account` are called with `{ p_kind }`/`{ confirmation }`.
- **error mapping** — `23505` → `duplicate`, `P0001 ai_quota_exceeded` → `quota`, `42501` → `forbidden`, thrown → `unavailable`.

## Test concerns

None.

## Docs to update

None.

## Debugging

**Root cause** — the CI coverage gate (`npm run check:ci`, thresholds `apps/web/src/lib/**`: lines 90%, branches 80%) failed while every test, typecheck and lint passed. The four spec scenarios exercise only a fraction of the 22-method repository: `student-repo.ts` had 58/111 lines (52%) and 31/100 branches (31%) covered, dragging the whole `apps/web/src/lib/**` aggregate to 80.74% lines / 71.81% branches.

**Evidence** — `/tmp/check.log` ends with `ERROR: Coverage for lines (80.74%) does not meet "apps/web/src/lib/**" threshold (90%)` and `ERROR: Coverage for branches (71.81%) does not meet "apps/web/src/lib/**" threshold (80%)`. `coverage/coverage-summary.json` shows `student-repo.ts` lines 58/111, branches 31/100.

**Verdict** — test. The implementation matches the design (all 22 methods, typed errors, no throws); the public tests only implemented the four delta-spec scenarios, so most methods were never exercised.

**Change** — added tests to `apps/web/src/lib/data/student-repo.test.ts` (not `acceptance/`): eleven repository tests covering `quizAnswers`, `latestMap` (array/single-object/null), `reviewNote`, `activities`, `saveActivity`/`setActivityStatus`/`removeActivity`, `addReflection`, `directory`, `requests` (sent/received, directory fallback), `sendIntro`/`answerIntro`/`introContact`, `updateProfile`, `consumeQuota`, plus `not_found` and the remaining error/fallback paths; and two `fakeSupabase` tests covering `single`, one-argument `upsert`/`order`, and a throwing rpc. No production code or spec changed. `npm run check` and `npm run coverage` now pass (261 tests; `apps/web/src/lib/**` above 90/80).
