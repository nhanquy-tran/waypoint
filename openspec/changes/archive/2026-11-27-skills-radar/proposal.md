Depends on: none
Touches: skills-radar, packages/shared/src/index.ts

# Skills radar and gaps

Implements #7.

## Why
The career map shows a six-axis radar comparing the shape of the student's answers with what their themes need, and lists the widest gaps. It compares shapes, not scores.

## What changes
- `packages/shared/src/radar.ts`: `AXES`, `Axis`, `studentShape`, `themeShape`, `compareShapes`.
- Export from `packages/shared/src/index.ts`.

## Out of scope
- Drawing the chart, the radial skills map.
