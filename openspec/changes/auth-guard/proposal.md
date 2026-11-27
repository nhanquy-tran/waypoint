Depends on: #100
Touches: auth-guard

# Auth and role guard

Implements #119.

## Why
App pages need a signed-in user, and staff areas need the right role. Pages and RLS still enforce access; the guard sends people to the right place early.

## What changes
- `apps/web/src/lib/auth/guard.ts`: `guardDecision(path, user)`.
- `apps/web/src/proxy.ts`: refreshes the session cookie (`@supabase/ssr`) and applies `guardDecision`.

## Out of scope
- Page content, sign-in itself.
