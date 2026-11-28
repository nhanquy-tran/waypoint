# Notes: skills-map (#159)

## What changed

- `apps/web/src/lib/charts/skills-map.ts`: implemented `layoutSkillsMap`. Themes are sorted by rank and placed on a ring of radius 90 around (200, 200) at `-90° + i × 120°`. Each theme's skills (technical first, then soft, at most six) sit on a ring of radius 170, spread evenly within ±50° of the theme angle (a lone skill sits on the theme angle), with `anchor` = `skill-<theme id>-<index>` and coordinates rounded to 1 decimal.
- `apps/web/src/components/skills-map.tsx`: implemented `SkillsMap`, an accessible SVG (`viewBox="0 0 400 400"`, `role="img"`) with a title, the centre label, theme labels, centre→theme and theme→skill lines, and one `<a href="#<anchor>">` per skill. Technical and soft skills use different CSS classes.
- `apps/web/src/components/career-map-view.tsx`: renders `SkillsMap` between the radar chart and the theme sections.
- `packages/shared/src/i18n.ts`: added `careerMap.skillsMapTitle` and `careerMap.you` in English and Vietnamese.

## How each scenario is verified

- `layoutSkillsMap` ("layout of a map"): `apps/web/src/lib/charts/skills-map.test.ts` pins the centre, the rank-1 theme at (200, 110), the ordered skills and anchors `skill-technology-0..2`, the middle skill at (200, 30), and every skill within 0.1 of radius 170.
- `SkillsMap` ("English map"): `apps/web/src/components/skills-map.test.tsx` asserts `role="img"`, `viewBox="0 0 400 400"`, the title and centre label from the dictionary, the `technology` title, and the three anchor links.

## Test concerns

None.

## Docs to update

None.
