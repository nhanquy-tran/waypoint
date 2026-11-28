# Design

## Data model
None; messages live in the component's state only.

## Contracts
- `ChatState = { questionId: string; messages: { role: "user" | "assistant"; text: string }[]; sending: boolean; notice: null | "quota" | "error" | "fallback" }`.
- `buildChatRequest(state, message)`: trims the message; empty, over 1000 characters, or while `sending` → `null`; otherwise `{ next: state with the user message appended, sending true, notice null; body: { questionId, message, history: the last 10 messages before it } }`.
- `applyChatResponse(state, status, body: unknown)`: `sending` false; 200 with a string `reply` appends it as assistant and sets `notice` to `fallback` when `body.fallback` is true; 429 → `notice: "quota"`; anything else (other status, network error passed as status 0, malformed body) → `notice: "error"`; the user's message stays in the list in every case.
- The panel shows the messages, an input (max 1000) and a send button disabled while sending, and the notice text (`quiz.chat.quota`, `quiz.chat.error`, `quiz.chat.fallback`) under the list.

## Failure modes
Every failure ends in a visible notice; the panel never throws.

## Alternatives
A server action per message: full page reloads in the middle of the quiz.

## ADR impact
Follows decision 0003.
