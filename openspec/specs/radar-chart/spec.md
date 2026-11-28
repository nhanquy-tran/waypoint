# radar-chart Specification

## Purpose
Draws the career map radar: the student's shape against the themes' shape on six axes.

## Requirements

### Requirement: Points follow the axes clockwise from the top
`radarPoints` SHALL place each axis value along its angle from the top, clockwise in axis order, scaled by the radius, clamped to 0–1 and rounded to 2 decimals.

#### Scenario: points and path
File: `apps/web/src/lib/charts/radar.test.ts`
- **GIVEN** a shape with Analytical 1, Creative 0.5, Leadership 2 and the rest 0, radius 100 and center (160, 160)
- **WHEN** `radarPoints` and `polygonPath` are called
- **THEN** Analytical is at (160, 60), Creative at (203.3, 135), Leadership (clamped to 1) at (160, 260), the zero axes are at (160, 160), and the path starts with `M 160 60` and ends with `Z`

### Requirement: The chart is accessible and labelled
`RadarChart` SHALL render an SVG with a title, a description, six axis labels in the locale, and one polygon for each series.

#### Scenario: Vietnamese chart
File: `apps/web/src/components/radar-chart.test.tsx`
- **GIVEN** locale `vi` and two shapes
- **WHEN** `RadarChart` is rendered
- **THEN** the SVG has `role="img"`, a `<title>` with `t("vi", "careerMap.radarTitle")`, the six Vietnamese axis labels, and elements with `data-series="student"` and `data-series="themes"`
