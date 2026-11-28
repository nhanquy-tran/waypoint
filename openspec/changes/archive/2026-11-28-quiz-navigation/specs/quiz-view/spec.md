## MODIFIED Requirements

### Requirement: A question step shows options, progress and notes
`QuizView` on a question SHALL show `n/6`, the options as checkboxes or radio buttons with the chosen ones checked, a note input per chosen interest, and a next button that submits the step; when the choice is not complete the student stays on the same step, so no client code is needed.

#### Scenario: interests step in Vietnamese
File: `apps/web/src/components/quiz-view.test.tsx`
- **GIVEN** locale `vi`, step 0 and interests `coding`
- **WHEN** `QuizView` is rendered
- **THEN** the text contains `1/6` and the Vietnamese label of `coding`, there are 12 checkboxes with one checked, an input named `note-coding`, and no back link

#### Scenario: incomplete single question
File: `apps/web/src/components/quiz-view.test.tsx`
- **GIVEN** locale `en`, step 2 (`team`) with nothing chosen
- **WHEN** `QuizView` is rendered
- **THEN** there are 5 radio buttons, a next button named `go` with value `next`, and there is a back link
