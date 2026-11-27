# Design

## Data model
None.

## Contracts
- `guardDecision(path: string, user: { role: "student" | "counselor" | "partner" | "admin" } | null): { action: "allow" } | { action: "redirect"; to: string }`:
  - public paths (no guard): `/`, `/about`, `/privacy`, `/terms`, `/login` and anything under `/login/`, `/auth/`, `/api/` (API routes check auth themselves), and static assets (`/_next/`, `/favicon.ico`);
  - app paths (`/dashboard`, `/discover`, `/career-map`, `/try`, `/activities`, `/progress`, `/linkup`, `/settings`, and anything under them) with no user → redirect to `/login?next=<encoded path>`;
  - `/counselor…` needs counselor or admin, `/partner…` partner or admin, `/admin…` admin; no user → login redirect as above; wrong role → `/dashboard`;
  - a signed-in user on `/login` → `/dashboard`;
  - any other path → allow.
- `proxy.ts` (thin; add `apps/web/src/proxy.ts` to the coverage `exclude` list in `vitest.config.ts`, like routes): creates the server client with the request and response cookies, calls `auth.getUser()`, reads the role from `profiles` for staff paths only, and returns `NextResponse.redirect` or the response with refreshed cookies. If Supabase fails, app and staff paths redirect to `/login` (fail closed).

## Failure modes
No user or no profile: treated as signed out. Supabase errors: fail closed to `/login`.

## Alternatives
Checking in every page: easy to forget one; the proxy covers them all, and RLS remains the real enforcement.

## ADR impact
Follows decision 0004.
