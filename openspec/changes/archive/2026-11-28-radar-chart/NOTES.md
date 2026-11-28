# Notes — radar-chart (#158)

## Summary

Implemented the career-map radar chart:

- `apps/web/src/lib/charts/radar.ts` — `radarPoints(shape, radius, center)` places each axis value along its angle (`-90° + i × 60°`, first axis straight up, clockwise in `AXES` order), clamped to 0–1 and rounded to 2 decimals; `polygonPath(points)` emits `M x0 y0 L x1 y1 … Z`.
- `apps/web/src/components/radar-chart.tsx` — `RadarChart({ locale, studentShape, themeShape })` renders a `320×320` SVG with `role="img"`, `<title>`/`<desc>`, three concentric grid hexagons (0.33, 0.66, 1), six axis lines with labels, a dashed themes polygon (`data-series="themes"`) and a solid student polygon (`data-series="student"`). Colours are CSS variables (`--radar-*`), not literals.
- `apps/web/src/components/career-map-view.tsx` — now renders `RadarChart` after the summary.
- `packages/shared/src/i18n.ts` — added `careerMap.radarTitle` and `careerMap.radarDesc` in English and Vietnamese.

## Scenario verification

- **Points follow the axes clockwise from the top** (`apps/web/src/lib/charts/radar.test.ts`): Analytical (i=0, −90°, 1) → (160, 60); Creative (i=1, −30°, 0.5) → (203.3, 135); Leadership (i=3, 90°, 2 clamped) → (160, 260); zero axes at centre (160, 160); path starts `M 160 60` and ends `Z`.
- **The chart is accessible and labelled** (`apps/web/src/components/radar-chart.test.tsx`): Vietnamese render contains `role="img"`, `viewBox="0 0 320 320"`, `careerMap.radarTitle`, `careerMap.radarDesc`, all six Vietnamese axis labels, and `data-series="student"` / `data-series="themes"`.

## Checks

- `npm run check` passes (typecheck, lint, 82 test files / 303 tests).
- `npm run build` passes.

## Docs to update

None.

## Test concerns

None — the tests match the spec and the design contracts.
