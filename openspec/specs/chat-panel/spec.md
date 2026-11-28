# chat-panel Specification

## Purpose
Sends quiz chat messages and turns the server's answers into the panel's state.

## Requirements

### Requirement: Requests carry the message and a short history
`buildChatRequest` SHALL refuse empty, too long or concurrent messages, and otherwise append the message and send it with the question id and the last ten earlier messages.

#### Scenario: building requests
File: `apps/web/src/lib/quiz-chat/client.test.ts`
- **GIVEN** a state for question `team` with 12 earlier messages, not sending
- **WHEN** it is called with `"  What does build mean?  "`, with `"   "`, and on a state that is sending
- **THEN** the first returns a body with message `What does build mean?`, question `team` and a history of the last 10 messages, and a state with 13 messages and sending true; the other two return null

### Requirement: Responses update the panel without losing the student's message
`applyChatResponse` SHALL append the reply on 200, mark fallbacks, show the quota notice on 429 and the error notice otherwise, always ending with `sending` false.

#### Scenario: reply, fallback, quota and failure
File: `apps/web/src/lib/quiz-chat/client.test.ts`
- **GIVEN** a sending state whose last message is the student's
- **WHEN** it receives 200 with reply `Think about…`, 200 with a reply and `fallback: true`, 429, and status 0 with no body
- **THEN** the first appends the assistant reply with no notice, the second appends it with notice `fallback`, the third has notice `quota`, the fourth has notice `error`, and in all four the student's message is still last or second to last and `sending` is false
