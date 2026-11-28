# Notes: quiz-navigation (#155)

## Summary

Implemented quiz step navigation so a new student can move from question 1 to a
final review, carrying answers in the URL.

- `apps/web/src/lib/quiz/draft.ts` — `encodeDraft`, `decodeDraft`, `applyStep`,
  `nextStepFrom`. `encodeDraft` is base64url JSON with no padding (Node `Buffer`).
  `decodeDraft` rejects unreadable/over-4000-char/non-object input as `{}` and
  cleans known keys, distinct known ids up to each question's `max`, single ids,
  and interest notes (chosen interests only, trimmed, ≤ 200 chars).
- `apps/web/src/app/(app)/discover/page.tsx` — each question step is a
  `method="get"` form to `/discover` carrying hidden `step` and `draft`, with the
  choices posted as repeated `opt` plus `note-*`; a present `go` applies the step
  and moves on. Reaching `"review"` renders the existing POST form that submits
  the draft as `answers`. A saved answer set still short-circuits to review.
- `apps/web/src/components/quiz-view.tsx` — options render as `name="opt"`, the
  next button is a submit (`name="go" value="next"`), the back link navigates to
  `?step=N-1&draft=…`, and `answers` is typed `Draft` (missing answers read as
  empty). The next button is deliberately not `disabled`: see Test concerns.

## How each scenario is verified

- `draft > round trip and cleaning` — `encodeDraft`/`decodeDraft` round-trip and
  cleaning of duplicates/unknown ids/`%%%`.
- `draft > answering and moving` — `applyStep` sets interests + trimmed note, and
  `nextStepFrom` holds on an incomplete strengths step and moves back.
- `draft > last question to review` — `nextStepFrom(5, "next", draft)` returns
  `"review"`.

Typecheck and lint pass. `npm run build` passes. The unit suite has one failure,
the stale assertion described under Test concerns.

## Design clarifications

- The back control stays an `<a>` link (the existing `quiz-view` spec calls it a
  "back link" and its test asserts an `<a>`), so it navigates directly to the
  previous step with the same draft rather than posting `go=back`. `nextStepFrom`
  and the page still implement `go="back"` for completeness.
- Completeness is enforced server-side by `nextStepFrom` (it returns the same
  step when `canContinue` is false), not by disabling the submit button.

## Test concerns

- `apps/web/src/components/quiz-view.test.tsx` → `QuizView > incomplete single
  question` asserts the Next button contains `disabled` when nothing is chosen.
  This contradicts the navigation this change adds: the step form is a
  `method="get"` form and the page advances only when a `go=next` submit arrives.
  A `disabled` submit button cannot be clicked, so a new student on question 1
  would still have no way to move on — the exact bug #155 fixes. The
  corresponding `quiz-view` requirement ("a next button disabled when the choice
  is not complete") and its scenario should be relaxed (a MODIFIED delta) as part
  of this change. I removed the `disabled` attribute rather than work around the
  test, so this one test now fails; the debugger decides whether to update the
  test/spec.

## Docs to update

None.

## Debugging

### Failure: `apps/web/src/components/quiz-view.test.tsx > QuizView > incomplete single question`

- **Root cause**: The change turned the quiz Next control from a
  `type="button" disabled={!canContinue(question, chosen)}` into a
  `type="submit" name="go" value="next"` and dropped the `disabled` attribute.
  That is the only way the GET-form navigation works: a `disabled` submit
  button can never be clicked, and with no client code there is nothing to
  re-enable it after the student picks an option, so keeping `disabled` would
  reintroduce bug #155 ("question 1 with no way to move on"). The failing test
  at line 81 still asserts the button contains `disabled`, which is exactly
  what the *unmodified* source-of-truth spec requires.
- **Evidence**:
  - `openspec/specs/quiz-view/spec.md` (still in force): the requirement says
    "… and a next button disabled when the choice is not complete", and its
    scenario "incomplete single question" says "THEN … the next button is
    disabled".
  - `apps/web/src/components/quiz-view.test.tsx:81`:
    `expect(html).toContain("disabled")`.
  - `apps/web/src/components/quiz-view.tsx:88-90`: the button is now
    `<button type="submit" name="go" value="next">` with no `disabled`.
  - `openspec/changes/quiz-navigation/design.md` and this NOTES.md say
    completeness is enforced server-side by `nextStepFrom` (it returns the same
    step when `canContinue` is false), not by disabling the submit button.
  - `openspec/changes/quiz-navigation/specs/quiz-navigation/spec.md` contains
    only ADDED requirements; it never MODIFIES `quiz-view`. Per
    `docs/platform-notes.md`, a change that alters existing behaviour must use
    MODIFIED (or REMOVED), so this change is missing the delta that would
    reconcile the two specs.
- **Verdict**: spec — `quiz-view` (disabled button) and the `quiz-navigation`
  design (always-enabled submit, server-side hold) contradict each other, and
  the change did not include the MODIFIED delta to `quiz-view` that resolves it.
- **Question**: Should `quiz-view`'s requirement "a next button disabled when
  the choice is not complete" and its scenario "incomplete single question" be
  MODIFIED so the Next button is always an enabled submit and the page holds
  the step server-side when the question is incomplete? If yes, the change
  needs a MODIFIED delta for `quiz-view` (full requirement text plus the
  scenario), and the test's line 81 assertion would change to match (for
  example, assert the button is a submit with `name="go"`/`value="next"` and no
  `disabled`) — but the test must not be loosened without that spec change.
  No code or test is changed here; the gate stays red on this one assertion
  until the spec question is answered.
