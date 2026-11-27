# progress-view Specification

## Purpose
The progress page: completion, counts, the counselor's note, a private reflection form with a daily prompt, and past reflections.

## Requirements

### Requirement: The daily prompt changes once a day in Vietnam time
`dailyPrompt` SHALL pick one of seven prompts by the day in Asia/Ho_Chi_Minh, so times on the same local day give the same prompt and the next local day gives the next one.

#### Scenario: local day boundary
File: `apps/web/src/lib/progress/prompt.test.ts`
- **GIVEN** the instants `2026-11-27T16:59:00Z` and `2026-11-27T17:01:00Z` (23:59 and 00:01 in Vietnam) and `2026-11-27T01:00:00Z`
- **WHEN** `dailyPrompt` is called with each in English
- **THEN** the first and third are equal, the second differs, and all are non-empty

### Requirement: The view shows progress, the note and reflections
`ProgressView` SHALL show the completion, the counts, the counselor note or the no-note text, the reflection form with the daily prompt and privacy line, past reflections with local dates, and unlocked achievements.

#### Scenario: with a note and reflections
File: `apps/web/src/components/progress-view.test.tsx`
- **GIVEN** locale `en`, completion 62.6, a `needs_discussion` note `Let's talk`, reflections `Second` (2026-11-27T17:30:00Z) and `First` (2026-11-26T03:00:00Z), and counts reflections 2, quizzes 1
- **WHEN** `ProgressView` is rendered
- **THEN** the text contains `63`, `t("en", "progress.needsDiscussion")`, `Let's talk`, `Second` before `First`, the date `28/11/2026`, `t("en", "progress.private")`, and the English name of `reflector`

#### Scenario: empty state in Vietnamese
File: `apps/web/src/components/progress-view.test.tsx`
- **GIVEN** locale `vi`, completion 0, no note and no reflections
- **WHEN** `ProgressView` is rendered
- **THEN** the text contains `t("vi", "progress.noNote")` and `t("vi", "progress.noReflections")`
