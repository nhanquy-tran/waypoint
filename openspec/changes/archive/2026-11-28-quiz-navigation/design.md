# Design

## Data model
None. The draft travels in the URL (`?step=&draft=`); it holds only option ids and short notes.

## Contracts
- `Draft = Partial<QuizAnswers>`.
- `encodeDraft(draft)`: base64url of the JSON, no padding. `decodeDraft(value: unknown)`: the reverse; anything unreadable, not an object, or over 4000 characters gives `{}`; unknown keys are dropped; multi questions keep only known distinct ids up to the question's limit; single questions keep a known id or drop it; notes keep only chosen interests, trimmed, at most 200 characters.
- `applyStep(draft, questionId, values: string[], notes: Record<string, string>)`: returns a new draft with that question set from `values` cleaned the same way (for `interests`, notes from `note-<id>` fields are applied); other questions unchanged.
- `nextStepFrom(step: number, go: "next" | "back", draft)`: `back` → `max(step - 1, 0)`; `next` → `step + 1` (or `"review"` after the last question) only when `canContinue` holds for the current question in the draft, else the same step.
- The page reads `step`, `draft`, `go`, `opt` (repeated) and `note-*` from `searchParams`, applies the step when `go` is present, and renders `QuizView` with the resulting step and draft; the step form is `method="get"` to `/discover` with hidden `step` and `draft`. At review, the existing POST form submits the draft as `answers`.

## Failure modes
A tampered draft is cleaned by `decodeDraft`; the server still validates on submit (#59).

## Alternatives
A client component holding state: more JavaScript; GET forms work without it.

## ADR impact
Follows decision 0002 (nothing new stored).
