Depends on: none
Touches: getting-started, packages/shared/src/index.ts

# Getting-started checklist

Implements #28.

## Why
The dashboard shows five first steps, how many are done, and what to do next.

## What changes
- `packages/shared/src/checklist.ts`: `STEPS` and `gettingStarted(state)`.
- Export from `packages/shared/src/index.ts`.

## Out of scope
- The dashboard page and reading the state from the database.
