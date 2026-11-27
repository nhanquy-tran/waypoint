Depends on: none
Touches: achievements, packages/shared/src/index.ts

# Achievements rules

Implements #27.

## Why
The dashboard and progress page show achievements unlocked by what the student has done. The rules are pure so every page agrees.

## What changes
- `packages/shared/src/achievements.ts`: `ACHIEVEMENTS` (ids, EN/VI names) and `unlockedAchievements(counts)`.
- Export from `packages/shared/src/index.ts`.

## Out of scope
- Storing achievements, notifications, LinkUp-based achievements.
