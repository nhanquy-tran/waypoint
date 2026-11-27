# Design

## Data model
None.

## Contracts
- `layoutSkillsMap(map: CareerMap)` returns `{ center: { x: 200; y: 200 }; themes: { id; title; x; y }[]; skills: { theme; name; kind: "technical" | "soft"; x; y; anchor }[] }`:
  - themes on a ring of radius 90 at angles `-90° + i × 120°` (rank order);
  - each theme's skills (technical first, then soft, at most 6 per theme) on a ring of radius 170, spread evenly within ±50° of the theme's angle (a single skill sits on the theme's angle);
  - `anchor` is `skill-<theme id>-<index>`; coordinates rounded to 1 decimal.
- `SkillsMap` renders `<svg viewBox="0 0 400 400" role="img">` with a title (`careerMap.skillsMapTitle`), the centre label (`careerMap.you`), lines from the centre to each theme and from each theme to its skills, theme labels, and each skill as a link (`<a href="#<anchor>">`) with its name; technical and soft skills use different CSS classes.

## Failure modes
None: pure render of a validated map.

## Alternatives
A force-directed layout: non-deterministic and hard to test.

## ADR impact
Follows decision 0005.
