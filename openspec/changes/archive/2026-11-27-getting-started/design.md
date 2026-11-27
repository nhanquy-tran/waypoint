# Design

## Data model
None. Pure TypeScript.

## Contracts
- `STEPS` in order: `sign-in`, `profile`, `quiz`, `career-map`, `save-activity`, each with `label: { en, vi }` (English: Sign in with your Google account, Complete your profile, Complete the Discover quiz, View your career map, Save an activity to your path).
- `state = { signedIn: boolean; profileComplete: boolean; quizDone: boolean; mapViewed: boolean; activitySaved: boolean }`.
- `gettingStarted(state): { steps: { id: StepId; done: boolean }[]; doneCount: number; total: 5; next: StepId | null }`. `next` is the first step not done, or `null` when all are done. A step counts as done only from its own flag (no inference between steps).

## Failure modes
None: no external calls.

## Alternatives
Hard-coding the checklist in the page: the progress page needs the same count.

## ADR impact
Follows decision 0005 (both languages).
