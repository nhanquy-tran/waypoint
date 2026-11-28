# skills-map Specification

## Purpose
Lays out and draws the radial map from the student to their themes and each theme's skills.

## Requirements

### Requirement: Themes on an inner ring, skills fanned around them
`layoutSkillsMap` SHALL place the three themes at radius 90 starting at the top, and each theme's skills (technical first, at most six) at radius 170 within 50 degrees either side of the theme, with stable anchors.

#### Scenario: layout of a map
File: `apps/web/src/lib/charts/skills-map.test.ts`
- **GIVEN** a valid map whose rank 1 theme `technology` has technical skills `coding`, `testing` and soft skill `teamwork`, and whose other themes have one technical skill each and no soft skills
- **WHEN** `layoutSkillsMap` is called
- **THEN** `technology` is at (200, 110), its three skills are listed in the order `coding`, `testing`, `teamwork` with anchors `skill-technology-0` to `skill-technology-2`, the middle one is at (200, 30), and every skill is 170 from the centre (within 0.1)

### Requirement: The drawing links every skill
`SkillsMap` SHALL render an accessible SVG with the centre label, the theme titles, and one link per skill to its anchor.

#### Scenario: English map
File: `apps/web/src/components/skills-map.test.tsx`
- **GIVEN** locale `en` and the map above
- **WHEN** `SkillsMap` is rendered
- **THEN** the SVG has `role="img"` and a title, the text contains `t("en", "careerMap.you")` and `technology`'s title, and there are links to `#skill-technology-0`, `#skill-technology-1` and `#skill-technology-2`
