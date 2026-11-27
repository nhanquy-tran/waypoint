# Design

## Data model
None.

## Contracts
- `dailyPrompt(date: Date, locale)`: seven prompts (`progress.prompt.0` … `progress.prompt.6`), chosen by the day number since 1970-01-01 in Asia/Ho_Chi_Minh (UTC+7, no daylight saving) modulo 7.
- `ProgressView({ locale, completionPercent, counts: { reflections; completed; quizzes; mapsViewed; saved }, reflections: { body; createdAt: string }[], counselorNote: { status: "reviewed" | "needs_discussion"; note: string } | null, today: Date })` renders:
  - completion as a whole percentage (clamped 0–100);
  - counts of reflections, unlocked achievements (`unlockedAchievements`) and completed activities;
  - the counselor note section: the status text (`progress.reviewed` or `progress.needsDiscussion`) and the note, or `progress.noNote`;
  - a reflection form (textarea `body`, max 2000) with `dailyPrompt(today, locale)` as placeholder and the privacy line `progress.private`;
  - past reflections in the given order with their date as `dd/mm/yyyy` in Asia/Ho_Chi_Minh, or `progress.noReflections`;
  - unlocked achievement names.

## Failure modes
None: pure render.

## Alternatives
A random prompt: changes on every render; a daily prompt is stable.

## ADR impact
Follows decisions 0002 and 0005.
