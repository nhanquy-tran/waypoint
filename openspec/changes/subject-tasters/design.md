# Design

## Data model
None. Typed content in TypeScript.

## Contracts
- One taster per quiz interest id (#5), in the quiz order: `{ id; title: L; minutes: 5; read: L; questions: [Q, Q, Q]; tryAtHome: L }` where `L = { en: string; vi: string }`.
- `Q` is either `{ id; kind: "choice"; prompt: L; options: { id; label: L }[]; answer: optionId }` (3–4 options) or `{ id; kind: "order"; prompt: L; items: { id; label: L }[]; answer: itemId[] }` (3–5 items, `answer` a permutation of the item ids). Each taster has at least one `choice` question; at least three tasters have an `order` question.
- `read` is 400–1200 characters in English, set in everyday situations for students in Vietnam (school, family, city life). Content is original: do not reuse examples, stories or wording from other products.
- `checkTaster(id, answers: Record<string, string | string[]>)`: unknown id throws `RangeError`; returns `{ score; total: 3; results: { id; correct: boolean }[] }` in question order; a missing or wrongly shaped answer is incorrect; an order answer is correct only in exactly the right order.

## Failure modes
None: no external calls.

## Alternatives
Storing tasters in the database: editing content through migrations; code is simpler until partners write tasters.

## ADR impact
Follows decision 0005.
