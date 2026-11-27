# career-map-view Specification

## Purpose
Shows a student's career map: summary, three ranked themes, their shape compared with the themes, and the widest gaps.

## Requirements

### Requirement: Themes are shown in rank order with their details
`CareerMapView` SHALL render the summary and the three themes in rank order with title, why, subjects, technical skills and soft skills under dictionary labels.

#### Scenario: English AI map
File: `apps/web/src/components/career-map-view.test.tsx`
- **GIVEN** locale `en`, source `ai` and a valid map whose themes are given in rank order 2, 1, 3 with distinct titles
- **WHEN** the component is rendered
- **THEN** the rank 1 title appears before rank 2 and rank 2 before rank 3, every subject and skill appears, the summary and `t("en", "careerMap.disclaimer")` appear, and `t("en", "careerMap.rulesNotice")` does not

### Requirement: Maps without AI say so
When `source` is `rules`, the component SHALL show the rules notice.

#### Scenario: rule-based map in Vietnamese
File: `apps/web/src/components/career-map-view.test.tsx`
- **GIVEN** locale `vi` and source `rules`
- **WHEN** the component is rendered
- **THEN** the text contains `t("vi", "careerMap.rulesNotice")` and `t("vi", "careerMap.title")`

### Requirement: The shape comparison lists values and gaps
The component SHALL list every axis with the student and themes values as whole percentages, and the gaps from `compareShapes`, or the no-gaps text.

#### Scenario: values and gaps
File: `apps/web/src/components/career-map-view.test.tsx`
- **GIVEN** student shape Analytical 1, Creative 0.8, Collaboration 0.8, Technical 0.2 (others 0) and theme shape Technical 1, Analytical 0.5, Creative 0.5, Communication 0.5 (others 0)
- **WHEN** the component is rendered in English
- **THEN** the Technical row shows 20 and 100, and the gaps section lists Technical before Communication

#### Scenario: no gaps
File: `apps/web/src/components/career-map-view.test.tsx`
- **GIVEN** a student shape of 1 on every axis
- **WHEN** the component is rendered
- **THEN** the text contains `t("en", "careerMap.noGaps")`
