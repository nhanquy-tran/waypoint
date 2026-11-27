Depends on: #1, #79
Touches: sign-in, packages/shared/src/i18n.ts

# Sign-in flows

Implements #100.

## Why
Students sign in with their school Google account or email and password (decision 0001); the first sign-in creates the profile through the existing trigger.

## What changes
- `apps/web/src/lib/auth/flows.ts`: `startGoogleSignIn`, `signInWithPassword`, `completeSignIn`, `signOut`, `safeNext`.
- `apps/web/src/components/login-view.tsx`: `LoginView({ locale, error? })`.
- Thin routes: `apps/web/src/app/login/page.tsx`, `apps/web/src/app/login/google/route.ts`, `apps/web/src/app/auth/callback/route.ts`, `apps/web/src/app/auth/signout/route.ts`.
- New `login.*` keys in both languages.

## Out of scope
- Restricting sign-up to a school domain, password reset, the proxy that refreshes sessions.
