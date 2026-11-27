# Design

## Data model
None.

## Contracts
- Props: `locale`, `map: CareerMap` (#9), `source: "ai" | "rules"`, `studentShape` and `themeShape` (`Record<Axis, number>`, #7).
- Renders in order:
  - title `careerMap.title` and the map's `summary`;
  - when `source` is `rules`, a notice `careerMap.rulesNotice` (made without AI, can be regenerated later);
  - the three themes in rank order, each with its rank, `title`, `why`, and three lists under `careerMap.subjects`, `careerMap.technicalSkills`, `careerMap.softSkills`;
  - a "your shape" section: for each of the six axes, a row with the axis label (`careerMap.axis.<Axis>`), the student value and the themes value as whole percentages (`Math.round(v * 100)`);
  - the widest gaps from `compareShapes(studentShape, themeShape)` under `careerMap.gaps`, or `careerMap.noGaps` when there are none;
  - the disclaimer `careerMap.disclaimer` (themes are starting points to explore, not predictions).
- Map content (titles, why, skills) is shown as given; only the labels come from the dictionary.

## Failure modes
None: a pure render of validated data.

## Alternatives
A chart library for the radar: a new dependency; numbers first, the drawing can come later.

## ADR impact
Follows decisions 0003 and 0005.
