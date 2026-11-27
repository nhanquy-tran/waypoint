# student-pages — notes

## Summary

Implemented the form-data server actions and the signed-in student pages for #121.

- `apps/web/src/lib/actions/student.ts`: `saveSettingsAction`, `deleteAccountAction`, `submitQuizAction`, `activityFormAction`, `reflectionAction`, `introAction`, `answerIntroAction` and `linkupProfileAction`. Each takes `(repo, formData, locale)` and returns a typed `ActionResult`; none throws. Repository failures become `ok: false` with the repo's error code; invalid input never reaches the repository.
- `apps/web/src/lib/data/student-repo.ts`: added `LinkupProfile`, `SaveLinkupProfile` and `StudentRepoWithLinkup` types and `linkupProfile()` / `saveLinkupProfile()` on `createStudentRepo`. The base `StudentRepo` interface is unchanged, so the existing `student-repo.test.ts` keeps compiling. `saveLinkupProfile` upserts the student's `linkup_profiles` row on `user_id`.
- `apps/web/src/lib/supabase/repo-client.ts`: `asStudentRepoClient` adapts the real Supabase server client (two-stage PostgREST builder) to the flat `StudentRepoClient` shape the repository uses; the awaited `{ data, error, count }` shape matches at runtime.
- `apps/web/src/lib/app/student-page.ts`: `loadStudentContext` (session + repo + profile → locale/name/role) and `loadGettingStarted` (the getting-started state) shared by the pages.
- `apps/web/src/app/(app)/layout.tsx`: renders `AppNav`; `apps/web/src/proxy.ts` sets `x-pathname` so the nav can mark the current page.
- Pages under `apps/web/src/app/(app)/`: `dashboard`, `discover`, `career-map`, `try`, `try/[id]`, `activities`, `progress`, `linkup`, `settings`.
- `apps/web/src/components/taster-view.tsx`: switched the `/try` links to `next/link` `Link`; the new `try/[id]` route made `no-html-link-for-pages` flag the old `<a href="/try">` anchors.

## How each scenario is verified

All five scenarios in `apps/web/src/lib/actions/student.test.ts` pass (`npx vitest run apps/web/src/lib/actions/student.test.ts`):

- settings and delete: `updateProfile` receives `{ display_name: "Minh", campus: "Times City", grade: 10, language: "vi" }` (snake_case `display_name`, grade normalised to a number); grade `13` → `fieldErrors: { grade: "invalid" }`; delete with `DELETE` → `{ ok: true, redirect: "/" }`.
- submit with the rule-based fallback: `saveQuizAnswers` is called, `consumeQuota("map")` returns `quota` so `generateCareerMap` falls back to rules, `saveMap("rules", …)` is called, result redirects to `/career-map`.
- unreadable answers: `answers: "not json"` → `{ ok: false, error: "invalid" }` and nothing saved (`saveQuizAnswers`, `saveMap`, `consumeQuota` all untouched).
- limits: a reflection of spaces, an 81-character intro topic and nine LinkUp interests return `invalid` without repository calls; `" coding , , design "` is saved as interests `["coding", "design"]`.
- repository down: a valid reflection and a valid activity save both return `ok: false`.

`npm run test` passes (266 tests) and `npm run lint` passes.

## Test concerns

`apps/web/src/lib/actions/student.test.ts` does not typecheck. It declares `type Mock = ReturnType<typeof vi.fn>`, which under Vitest 5 resolves to `Mock<Procedure | Constructable>` — a union whose constructor-only member has no call signature. `Record<keyof StudentRepo | "saveLinkupProfile", Mock>` is therefore not assignable to `StudentRepo` (nor to `StudentRepo & SaveLinkupProfile`), so `tsc` reports `FakeRepo` is not assignable at every action call site (lines 69, 74, 78, 102, 115, 126, 131, 139, 148, 168, 169).

This is pre-existing and independent of the implementation: the committed stub already typed the actions as `(repo: StudentRepo, …)` and the `StudentRepo` interface is unchanged. The tests run and pass at runtime, but both `npm run typecheck` and `npm run build` stop on this one file. The fix belongs in the test (use a callable mock type instead of `ReturnType<typeof vi.fn>`), which is outside what the developer may touch; the debugger should decide.

## Docs to update

None.

## Debugging

Two gate failures, in the order the gate surfaced them.

### 1. Typecheck: `FakeRepo` not assignable to `StudentRepo` (verdict: test)

**Evidence.** `npm run check:ci` stopped at `next typegen && tsc --noEmit` with `TS2345` at every action call site in `apps/web/src/lib/actions/student.test.ts` (lines 69, 74, 78, 102, 115, 126, 131, 139, 148, 168, 169): `Type 'Mock<Procedure | Constructable>' is not assignable to type '() => Promise<Result<Profile>>'`, and the deeper type is `MockInstance<Procedure | Constructable> & (new (...args: any[]) => any) & {}` — a constructor-only shape with no call signature.

**Root cause.** The test declared `type Mock = ReturnType<typeof vi.fn>`. Vitest 5 types `vi.fn` as `<T extends Procedure | Constructable = Procedure>(...): Mock<T>`, and `ReturnType` instantiates the type parameter to its *constraint* (`Procedure | Constructable`) rather than its *default* (`Procedure`). For the union, `Mock` distributes to `{ new; call } | { new }`, which collapses to a constructor-only call signature, so no mock is assignable to the repo's `() => Promise<...>` methods. The base `StudentRepo` interface and the action signatures were unchanged, so the code was not at fault.

**Fix.** Import the callable `Mock` type directly (its default `Procedure` parameter yields `(...args: any[]) => any` with the mock methods) and drop the broken alias. `import { describe, expect, it, vi, type Mock } from "vitest";` and delete `type Mock = ReturnType<typeof vi.fn>;`. No assertion changed; the 5 scenarios still pass at runtime.

### 2. Coverage: `apps/web/src/lib/**` lines 89.21% < 90% (verdict: code)

**Evidence.** Once the typecheck stopped short-circuiting `check:ci`, `vitest run --coverage` reported `ERROR: Coverage for lines (89.21%) does not meet "apps/web/src/lib/**" threshold (90%)`. Per-file: `lib/app/student-page.ts` 0/8 lines, `lib/supabase/repo-client.ts` 0/1 lines, `lib/actions/student.ts` 66/89 lines (74%).

**Root cause.** The change added `lib` code with no tests: the two new `student-page.ts` loaders, the `asStudentRepoClient` adapter, and the action branches the five spec scenarios do not exercise (`answerIntroAction` entirely, plus the success paths and `saveSettingsAction`/`deleteAccountAction` failure paths).

**Fix.** Added focused unit tests (no assertions weakened or removed):
- `apps/web/src/lib/app/student-page.test.ts`: `loadGettingStarted` (complete, partial, repository-down) and `loadStudentContext` (signed-in load; redirect to `/login` with no user).
- `apps/web/src/lib/supabase/repo-client.test.ts`: `asStudentRepoClient` returns the same object.
- `apps/web/src/lib/actions/student.test.ts`: `successful writes`, `answer intro`, `settings and delete failures`, `invalid quiz answers shape`.

After the fix: 276 tests pass, coverage lines 95.47%, `npm run check:ci` and `npm run build` both pass.

## Scope narrowed at the gate
The review of PR #145 found that 7 of 8 actions are not called by any page. The change was too large for one build, so the gate narrowed it: this change delivers the tested actions, the page routes with their views, and the settings form. Wiring the other forms and showing action errors after a redirect is #146.
