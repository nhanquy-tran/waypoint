# Design

## Data model
None.

## Contracts
- Axis `i` (in `AXES` order, 0–5) sits at angle `-90° + i × 60°` (first axis straight up, clockwise).
- `radarPoints(shape, radius, center)`: for each axis, the point at `radius × value` from `center` along its angle, with values clamped to 0–1 and coordinates rounded to 2 decimals.
- `polygonPath(points)`: `M x0 y0 L x1 y1 … Z` with the rounded numbers.
- `RadarChart` renders an `<svg viewBox="0 0 320 320" role="img">` with `<title>` (`careerMap.radarTitle`) and `<desc>` (`careerMap.radarDesc`), a grid of three concentric hexagons (0.33, 0.66, 1), six axis lines with labels (`careerMap.axis.<Axis>`), the themes' polygon (dashed, `data-series="themes"`) and the student's polygon (solid, `data-series="student"`). Colours come from CSS variables, not literals.

## Failure modes
None: pure render.

## Alternatives
A chart library: a dependency for six points.

## ADR impact
Follows decision 0005.
