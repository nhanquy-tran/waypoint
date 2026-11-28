Depends on: #61
Touches: radar-chart

# Radar chart

Implements #158.

## Why
The career map compares the shape of the student's answers with what their themes need; a picture reads faster than numbers.

## What changes
- `apps/web/src/lib/charts/radar.ts`: `radarPoints(shape, radius, center)` and `polygonPath(points)`.
- `apps/web/src/components/radar-chart.tsx`: `RadarChart({ locale, studentShape, themeShape })`, used by `CareerMapView`.

## Out of scope
- Animation, hover tooltips.
