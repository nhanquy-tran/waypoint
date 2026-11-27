# Design

## Data model
None new.

## Contracts
- Every action takes `(repo, formData: FormData, locale)` and returns `{ ok: true; redirect?: string } | { ok: false; error: string; fieldErrors?: Record<string, string> }`. Actions never throw.
  - `saveSettingsAction`: reads `displayName`, `campus`, `grade`, `language`; uses `saveSettings` (#60) with `repo.updateProfile`.
  - `deleteAccountAction`: reads `confirmation`; uses `deleteAccount` (#60) with `repo.deleteAccount`; on success `redirect: "/"`.
  - `submitQuizAction`: reads the answers as JSON from the field `answers`; uses `submitQuiz` (#59) with `repo.saveQuizAnswers` and `generateCareerMap` (#25) wired to `repo.consumeQuota("map")`, the Claude adapter (#57) and `repo.saveMap`; on success `redirect: "/career-map"`. Invalid JSON → `invalid`.
  - `activityFormAction`: reads `kind`, `id`, `status`; uses `activityAction` (#63).
  - `reflectionAction`: reads `body` (1–2000 after trimming, else `invalid`) and optional `activityId`; `repo.addReflection`.
  - `introAction`, `answerIntroAction`, `linkupProfileAction`: read their fields, check lengths as in #39 and #38 (topic 1–80, message ≤ 300, looking for ≤ 200, project ≤ 500, at most 8 comma-separated interests and strengths, trimmed, empty dropped) and call the repository.
- Pages: server components that create the Supabase server client, build the repository for the signed-in user, load what their view needs, choose the locale from the profile language (`en` when unknown) and render the view; forms post to server actions that call the functions above and `redirect` or re-render with errors. The career map page computes `studentShape` from the saved answers and `themeShape` from the map's axes.

## Failure modes
Repository errors become messages in the student's language; a failed map generation keeps the answers and shows a retry (`map_failed`).

## Alternatives
Client components fetching through API routes: more code and more public endpoints.

## ADR impact
Follows decisions 0002, 0003 and 0005.
