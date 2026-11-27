# sign-in Specification

## Purpose
Sign in with Google or email and password, the callback after Google, sign out, and the login page.

## Requirements

### Requirement: Redirect targets stay on this site
`safeNext` SHALL return the given path only when it starts with a single `/`, and `/dashboard` otherwise.

#### Scenario: safe and unsafe targets
File: `apps/web/src/lib/auth/flows.test.ts`
- **GIVEN** the values `/career-map`, `//evil.example`, `https://evil.example`, `/\evil`, and `undefined`
- **WHEN** `safeNext` is called on each
- **THEN** it returns `/career-map`, then `/dashboard` four times

### Requirement: Google sign-in returns to the callback
`startGoogleSignIn` SHALL ask for Google with a redirect to `/auth/callback` carrying the safe next path, and SHALL report `oauth_failed` when no URL comes back.

#### Scenario: start and failure
File: `apps/web/src/lib/auth/flows.test.ts`
- **GIVEN** a fake auth client returning url `https://accounts.example/x`, and one returning an error
- **WHEN** `startGoogleSignIn(auth, "https://app.example", "//evil")` is called on each
- **THEN** the first returns the url and the fake received `redirectTo` `https://app.example/auth/callback?next=%2Fdashboard`, and the second returns `oauth_failed`

### Requirement: Email sign-in validates and hides which part was wrong
`signInWithPassword` SHALL refuse malformed input without calling the client and SHALL report `credentials` for any auth error.

#### Scenario: invalid, wrong and right
File: `apps/web/src/lib/auth/flows.test.ts`
- **GIVEN** a fake client that fails for password `wrongpass1` and succeeds otherwise
- **WHEN** it is called with email `minh` and password `secret123`, then `minh@school.edu.vn` with `wrongpass1`, then with `rightpass1`
- **THEN** the results are `invalid` (no call), `credentials`, and ok

### Requirement: The callback and sign-out always land somewhere safe
`completeSignIn` SHALL redirect to the safe next path after a good exchange and to `/login?error=callback` otherwise; `signOut` SHALL redirect to `/` even when the call fails.

#### Scenario: callback and sign-out
File: `apps/web/src/lib/auth/flows.test.ts`
- **GIVEN** fakes where the exchange succeeds, the exchange fails, and sign-out fails
- **WHEN** `completeSignIn` is called with code `abc` and next `/progress`, with code `abc` on the failing fake, with no code, and `signOut` is called
- **THEN** the redirects are `/progress`, `/login?error=callback`, `/login?error=callback` and `/`

### Requirement: The login page in both languages
`LoginView` SHALL show the Google button, the email form, the first-sign-in note, links to the terms and privacy pages, and the error text for an error code.

#### Scenario: Vietnamese login with an error
File: `apps/web/src/components/login-view.test.tsx`
- **GIVEN** locale `vi` and error `credentials`
- **WHEN** `LoginView` is rendered
- **THEN** the text contains `t("vi", "login.google")` and `t("vi", "login.error.credentials")`, there are inputs named `email` and `password`, and links to `/terms` and `/privacy`
