# quiz-view Specification

## Purpose
The quiz page view: one question at a time, a review step and the AI helper panel.

## Requirements

### Requirement: Choosing options respects the limits
`toggleOption` SHALL replace the choice for single questions, add or remove for multi questions up to the limit, and ignore unknown ids; `canContinue` SHALL be true only for 1 to the limit known choices.

#### Scenario: multi and single questions
File: `apps/web/src/lib/quiz/steps.test.ts`
- **GIVEN** the `interests` question with `coding`, `maths`, `music` chosen, and the `team` question with `plan` chosen
- **WHEN** `design` is toggled on interests, `maths` is toggled on interests, and `ideas` is toggled on team
- **THEN** interests stay `coding`, `maths`, `music` after the first toggle, become `coding`, `music` after the second, team becomes `ideas`, and `canContinue` is true for each result and false for `[]`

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

### Requirement: The review step lists every answer and the chat panel is shown
On `"review"` the view SHALL list each question with its chosen labels and notes and a submit button; on every step it SHALL show the chat messages, the message input and the privacy line.

#### Scenario: review with chat
File: `apps/web/src/components/quiz-view.test.tsx`
- **GIVEN** locale `en`, step `"review"`, complete answers with note `coding: "games"`, and chat messages `What is this?` and `It asks how you like to work.`
- **WHEN** `QuizView` is rendered
- **THEN** the text contains `Technology & Coding`, `games`, `t("en", "quiz.submit")`, both messages in order and `t("en", "quiz.chatPrivacy")`, and there is an input named `message`
