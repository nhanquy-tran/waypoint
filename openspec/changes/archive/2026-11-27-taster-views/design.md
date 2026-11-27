# Design

## Data model
None.

## Contracts
- `TasterList({ locale })`: the intro `try.intro`, then one link per taster in `TASTERS` order to `/try/<id>` with its title and `try.minutes` (5).
- `TasterView({ locale, id, answers = {}, checked = false })`: unknown id renders `try.notFound` with a link back to `/try`. Otherwise: a back link to `/try`, the title, the read, the three questions (choice: radio buttons named `<questionId>`; order: the items in their given order with position inputs named `<questionId>-<itemId>`), and:
  - when `checked`, the result of `checkTaster(id, answers)`: `try.score` with `score/3` and per question `try.correct` or `try.incorrect`;
  - always the try-at-home text and three feeling buttons (`try.feel.more`, `try.feel.ok`, `try.feel.no`); the first links to `/activities`, the third to `/try`.

## Failure modes
Unknown taster: a not-found message, never a crash.

## Alternatives
Client-only checking: the shared checker already works on both sides.

## ADR impact
Follows decision 0005.
