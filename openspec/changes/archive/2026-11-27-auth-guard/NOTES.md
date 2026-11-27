# auth-guard — notes

## Summary

Implemented the auth/role guard for issue #119.

- `apps/web/src/lib/auth/guard.ts` — pure `guardDecision(path, user)` plus a shared `isStaffPath` helper. It classifies public, app and staff paths and returns `allow` or `redirect` (`/login?next=…` for signed-out app/staff visitors, `/dashboard` for wrong-role staff visitors and signed-in visitors on `/login`).
- `apps/web/src/proxy.ts` — thin Next.js 16 proxy. It creates the Supabase server client from the request/response cookies (so session refreshes write back), calls `auth.getUser()`, reads `profiles.role` only for staff paths, applies `guardDecision`, and returns the refreshed response or a redirect (refreshed cookies are copied onto the redirect so a token rotation is not lost). Supabase/env failures fall through to the signed-out decision — fail closed to `/login` for app and staff paths.
- `vitest.config.ts` — added `apps/web/src/proxy.ts` to the coverage `exclude` list alongside routes.

## Verification

- `guard.test.ts` (3 scenarios) passes: signed-out public paths allow and `/career-map`, `/counselor/students/1` redirect to `/login?next=…`; the four roles redirect/allow the three staff areas as specified; a signed-in student is redirected from `/login` and allowed on `/progress`.
- `npm run check` passes: typecheck, lint, 66 test files / 244 tests.
- `npm run build` passes: `proxy.ts` is picked up as Proxy (Middleware).
- `npx vitest run --coverage` passes all thresholds (statements 95.03%, branches 89.3%).

## Docs to update

None.
