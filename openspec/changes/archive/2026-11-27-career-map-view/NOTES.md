# Notes: career-map-view (#61)

## Summary

Implemented the `CareerMapView` component and the `careerMap.*` dictionary keys it needs.

- `apps/web/src/components/career-map-view.tsx` — `CareerMapView({ locale, map, source, studentShape, themeShape })`. It sorts the map's themes by rank, renders the summary, the rules notice when `source === "rules"`, each theme's rank/title/why plus the subjects, technical-skills and soft-skills lists under dictionary labels, a per-axis shape section with student and theme values as whole percentages, the widest gaps from `compareShapes` (or `careerMap.noGaps`), and the disclaimer.
- `packages/shared/src/i18n.ts` — added `careerMap.title`, `rulesNotice`, `subjects`, `technicalSkills`, `softSkills`, `axis.{Analytical,Creative,Communication,Leadership,Technical,Collaboration}`, `gaps`, `noGaps` and `disclaimer` in both English and Vietnamese.

## How each scenario is verified

- English AI map — `career-map-view.test.tsx`: titles appear in rank order 1, 2, 3 even though the map lists them 2, 1, 3; summary, every subject/skill and `careerMap.disclaimer` appear; `careerMap.rulesNotice` does not.
- Rule-based map in Vietnamese — renders `careerMap.rulesNotice` and `careerMap.title` in Vietnamese.
- Values and gaps — the Technical shape row shows 20 (student) and 100 (theme); the gaps section lists Technical before Communication (gap 0.8 before 0.5).
- No gaps — a student shape of 1 on every axis yields an empty gap list, so the text shows `careerMap.noGaps`.

## Docs to update

None.

## Test concerns

None.
