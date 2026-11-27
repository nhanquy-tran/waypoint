Depends on: #1, #63
Touches: app-shell, packages/shared/src/i18n.ts

# App shell navigation

Implements #80.

## Why
Signed-in users move between the student pages, and staff reach their own areas by role.

## What changes
- `apps/web/src/components/app-nav.tsx`: `AppNav({ locale, role, name, currentPath })`.
- `apps/web/src/lib/nav.ts`: `navItems(role)`.
- New `nav.*` keys for counselor, partner, admin, sign out and the language switch.

## Out of scope
- The layout route, the sign-out handler, mobile menus.
