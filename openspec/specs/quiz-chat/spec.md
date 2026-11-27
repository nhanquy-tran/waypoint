# quiz-chat Specification

## Purpose
Builds the prompt for the AI helper beside a quiz question, bounded in size and free of personal data.

## Requirements

### Requirement: The system prompt names the question and the rules
The system text SHALL contain the question label and all its option labels in the requested language, and SHALL tell the model to answer in that language in at most 120 words without choosing answers or asking for personal details.

#### Scenario: Vietnamese question context
File: `packages/shared/src/chat-prompt.test.ts`
- **GIVEN** question `team` and locale `vi`
- **WHEN** `buildQuizChatPrompt` is called with an empty history and message `What does this mean?`
- **THEN** the system text contains the Vietnamese labels of the `team` question and its five options, `120` and `Vietnamese`, and the messages are only that user message

### Requirement: History is bounded and cleaned
The messages SHALL be the last 10 non-empty history entries followed by the new message, each trimmed and cut to 1000 characters.

#### Scenario: long history
File: `packages/shared/src/chat-prompt.test.ts`
- **GIVEN** 14 history entries, one of them only spaces, and one 1500 characters long within the last 10
- **WHEN** `buildQuizChatPrompt` is called
- **THEN** there are 11 messages, the first is the 4th non-empty entry, the long one is 1000 characters, and the last is the new message

### Requirement: Personal data is removed
`redactPersonalData` SHALL replace email addresses and runs of 9 or more digits (with spaces, dots or dashes between them) with `[removed]`, and the prompt SHALL apply it to every message.

#### Scenario: email and phone number
File: `packages/shared/src/chat-prompt.test.ts`
- **GIVEN** the message `mail me at minh@school.edu.vn or call 090 123 4567, I am in grade 10`
- **WHEN** `buildQuizChatPrompt` is called
- **THEN** the user message is `mail me at [removed] or call [removed], I am in grade 10`

#### Scenario: unknown question
File: `packages/shared/src/chat-prompt.test.ts`
- **GIVEN** question id `favourite-food`
- **WHEN** `buildQuizChatPrompt` is called
- **THEN** it throws a `RangeError`
