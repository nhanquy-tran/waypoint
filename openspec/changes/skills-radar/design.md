# Design

## Data model
None. Pure TypeScript in `packages/shared/src/radar.ts`.

## Contracts
- `AXES = ["Analytical", "Creative", "Communication", "Leadership", "Technical", "Collaboration"] as const; type Axis`.
- Strength to axis (weight 1): `analysis`, `problem-solving`, `research` → Analytical; `creativity` → Creative; `communication`, `presenting` → Communication; `leadership`, `organisation` → Leadership; `technical`, `making` → Technical; `empathy`, `teamwork` → Collaboration.
- Interest to axis (weight 0.25): `maths`, `science`, `history`, `environment` → Analytical; `design`, `music` → Creative; `writing`, `languages` → Communication; `business` → Leadership; `coding` → Technical; `sport`, `psychology` → Collaboration.
- `studentShape({ strengths, interests }): Record<Axis, number>`: sum the weights per axis (unknown ids ignored), then divide every axis by the largest; all zeros when nothing is known.
- `themeShape(themes: Axis[][]): Record<Axis, number>`: count how many times each axis appears across the themes, divided by the largest count; all zeros for no themes.
- `compareShapes(student, theme): { gaps: { axis: Axis; gap: number }[] }`: `gap = theme[axis] - student[axis]`, only positive gaps, largest first, at most 3, ties in `AXES` order, rounded to 2 decimals. Shape values are also rounded to 2 decimals.

## Failure modes
None: no external calls.

## Alternatives
Scoring against fixed thresholds: reads as a test result, which the product avoids; comparing shapes does not.

## ADR impact
None.
