# quiz-chat-api Specification

## Purpose
The server endpoint behind the AI helper beside quiz questions, with quota, validation and safe failures.

## Requirements

### Requirement: A valid message from a student gets a reply and uses one chat
For a signed-in user and a valid body, `handleQuizChat` SHALL consume one chat use, call the model with the prompt from `buildQuizChatPrompt`, and return 200 with the reply and the uses remaining.

#### Scenario: reply
File: `apps/web/src/lib/quiz-chat/handle.test.ts`
- **GIVEN** fakes with user `u1`, a quota returning 12 and a model replying `Think about what you enjoy`
- **WHEN** `handleQuizChat` is called with question `team` and message `What does this mean?`
- **THEN** the result is 200 with reply `Think about what you enjoy` and remaining 12, and the model received a system prompt containing the `team` question label

### Requirement: Requests are checked before any AI use
The handler SHALL return 401 without a user and 400 for an invalid body, in both cases without touching the quota or the model.

#### Scenario: unauthorized and invalid
File: `apps/web/src/lib/quiz-chat/handle.test.ts`
- **GIVEN** fakes that record calls
- **WHEN** it is called with no user, and with a user but an unknown question id, an empty message, and 21 history entries
- **THEN** the results are 401 and three times 400, and neither the quota nor the model was called

### Requirement: Quota limits fail closed
A quota error containing `ai_quota_exceeded` SHALL give 429 and any other quota error 503, without calling the model.

#### Scenario: over the limit and quota store down
File: `apps/web/src/lib/quiz-chat/handle.test.ts`
- **GIVEN** a quota that throws `ai_quota_exceeded`, and one that throws `connection refused`
- **WHEN** `handleQuizChat` is called with a valid body
- **THEN** the results are 429 `quota_exceeded` and 503 `unavailable`, and the model was not called

### Requirement: Model failures give a friendly fallback
When the model call fails, the handler SHALL return 200 with a fixed fallback sentence in the student's language and `fallback: true`.

#### Scenario: model unavailable in Vietnamese
File: `apps/web/src/lib/quiz-chat/handle.test.ts`
- **GIVEN** a model that throws
- **WHEN** `handleQuizChat` is called with locale `vi`
- **THEN** the result is 200 with `fallback: true` and a non-empty reply different from the English fallback
