Depends on: none
Touches: profile-input, packages/shared/src/index.ts

# Profile input validation

Implements #2.

## Why
The settings form and the server must agree on what a valid profile is before it reaches the database.

## What changes
- `packages/shared/src/profile.ts`: `CAMPUSES`, `validateProfile(input: unknown)`.
- Export from `packages/shared/src/index.ts`.

## Out of scope
- The settings page and the database write.
