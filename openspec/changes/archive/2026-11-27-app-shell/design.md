# Design

## Data model
None.

## Contracts
- `navItems(role: "student" | "counselor" | "partner" | "admin")` returns `{ href; key }[]`: always `/dashboard` (`nav.dashboard`), `/discover`, `/career-map`, `/try`, `/activities`, `/progress`, `/linkup`, `/settings` in that order; then `/counselor` (`nav.counselor`) for counselor and admin, `/partner` (`nav.partner`) for partner and admin, `/admin` (`nav.admin`) for admin. An unknown role gets the student list.
- `AppNav` renders the items as links with text from the dictionary; the item whose `href` equals `currentPath` or is a prefix followed by `/` gets `aria-current="page"`. It shows the user's name (or nothing when empty), a link switching language (`?lang=vi` when the locale is `en`, else `?lang=en`) labelled `nav.language`, and a sign-out form posting to `/auth/signout` with the button `nav.signOut`.

## Failure modes
None: pure render.

## Alternatives
Role checks inside each page link: scattered; one list keeps it consistent.

## ADR impact
Follows decisions 0004 and 0005. Hiding links is convenience only; pages and RLS still enforce roles.
