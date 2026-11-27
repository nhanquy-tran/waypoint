# Notes — app-shell

## What changed

- `apps/web/src/lib/nav.ts`: `navItems(role)` returns the eight student links in fixed order, then `/counselor` for counselor/admin, `/partner` for partner/admin, and `/admin` for admin. Unknown roles get the student list (8 links).
- `apps/web/src/components/app-nav.tsx`: `AppNav` renders the links with dictionary text, marks the active page with `aria-current="page"` (exact `href` or prefix + `/`), shows the name when non-empty, links the other language (`?lang=…`), and renders a sign-out form posting to `/auth/signout`.
- `packages/shared/src/i18n.ts`: added `nav.counselor`, `nav.partner`, `nav.admin`, `nav.signOut`, `nav.language` in English and Vietnamese.

## How each scenario is verified

- **each role** (`nav.test.ts`): link counts 8/9/9/11/8, first link `/dashboard`, admin ends with `/counselor`, `/partner`, `/admin`. Passes.
- **counselor on a sub-page in Vietnamese** (`app-nav.test.tsx`): renders name, `nav.counselor` and `nav.signOut` text, exactly one `aria-current="page"` on `/counselor`, language link `?lang=en`, form posts to `/auth/signout`. Passes.
- **student has no staff links** (`app-nav.test.tsx`): no `/counselor`, `/partner` or `/admin` hrefs. Passes.

`npm run check` (typecheck + lint + 206 tests) and `npm run build` both pass.

## Test concerns

None.

## Docs to update

None.
