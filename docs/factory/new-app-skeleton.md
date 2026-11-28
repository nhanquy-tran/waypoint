# New app skeleton

The next app is copied from this repository. Before the first factory build, the skeleton must already look and work like an app, because no spec asks for these and no unit test notices they are missing (Waypoint's first morning: no CSS, a sign-in form with no handler).

Copy these from Waypoint and adapt the names, colours and copy:

| Piece | Waypoint file | Done when |
|---|---|---|
| Base stylesheet for semantic elements (layout, type, cards, forms, buttons, nav, tables, dark mode) | `apps/web/src/app/globals.css` | Root layout imports it; a page of bare `<main><h1><form>` looks finished |
| Root layout with language and theme | `apps/web/src/app/layout.tsx` | `lang` follows the profile language |
| Signed-in layout with a header bar, navigation and sign-out | `apps/web/src/app/(app)/layout.tsx`, `apps/web/src/components/app-nav.tsx`, `apps/web/src/lib/nav.ts` | Every role sees its pages in the nav |
| Working sign-in: email + password and Google, callback, sign-out | `apps/web/src/app/login/`, `apps/web/src/app/auth/` | A real Supabase project signs a user in and out |
| Auth guard for signed-in routes | `apps/web/src/proxy.ts`, `apps/web/src/lib/auth/` | Signed-out users land on `/login` |
| Supabase server client and env check | `apps/web/src/lib/supabase/` | Missing env names fail with a clear message |
| Deploy wiring | `apps/web/vercel.json`, `.github/workflows/supabase-migrate.yml`, `.github/scripts/vercel-ignore.sh` | Main deploys; migrations apply on merge |
| Factory machinery | `.github/`, `.claude/`, `openspec/config.yaml`, `docs/platform-notes.md` | `npm run check` passes on the empty app |

Checks that keep it that way (run inside `npm run check`, no extra build time):

- `.github/scripts/wiring-check.mjs`: the root layout imports a stylesheet, every form submits somewhere, every page is linked or redirected to.
- Spec lint (`factory-eval.mjs spec`): UI changes must have a `## Wiring` section naming each form's action and result and how each new page is reached.

UI tests (Playwright against a deployed preview) run as a separate pass after an overnight build, not on every build.
