Depends on: #41, #82, #83, #104
Touches: admin-partner-views, packages/shared/src/i18n.ts

# Admin and partner views

Implements #105.

## Why
Admins see the overview and manage roles; partners keep their organisation profile and see engagement with their activities.

## What changes
- `apps/web/src/components/admin-view.tsx`: `AdminView({ locale, overview, users, query, roleFilter })`.
- `apps/web/src/components/partner-view.tsx`: `PartnerView({ locale, organisation, stats })`.
- New `admin.*` and `partner.*` keys in both languages.

## Out of scope
- Loading data, the role-change and save routes, the audit log page.
