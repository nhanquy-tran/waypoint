Depends on: #1, #7, #9
Touches: career-map-view, packages/shared/src/i18n.ts

# Career map view

Implements #61.

## Why
Students read their three themes, why they fit, what to study and practise, and where their answers and their themes differ most. Maps made without AI say so.

## What changes
- `apps/web/src/components/career-map-view.tsx`: `CareerMapView({ locale, map, source, studentShape, themeShape })`.
- New `careerMap.*` dictionary keys in both languages.

## Out of scope
- The page route, the radial skills map and the radar drawing (the component lists the axis values and gaps as text and data attributes).
