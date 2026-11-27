Depends on: #158
Touches: skills-map

# Radial skills map

Implements #159.

## Why
Students see how each theme branches into the skills it needs, and where to start practising.

## What changes
- `apps/web/src/lib/charts/skills-map.ts`: `layoutSkillsMap(map)`.
- `apps/web/src/components/skills-map.tsx`: `SkillsMap({ locale, map })`, used by `CareerMapView`.

## Out of scope
- Practice guides per skill (each skill links to an anchor in the skills list already on the page).
