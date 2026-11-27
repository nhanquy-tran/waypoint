# Design

## Data model
None new: Supabase Auth plus the profiles trigger (scaffold).

## Contracts
- `type AuthClient = { signInWithOAuth(args: { provider: "google"; options: { redirectTo: string } }): Promise<{ data: { url: string | null }; error: unknown }>; signInWithPassword(args: { email: string; password: string }): Promise<{ error: unknown }>; exchangeCodeForSession(code: string): Promise<{ error: unknown }>; signOut(): Promise<{ error: unknown }> }` (the shape of `supabase.auth`).
- `safeNext(next: unknown)`: returns `next` only when it is a string starting with a single `/` (not `//`, not containing `\`), else `/dashboard`. Prevents open redirects.
- `startGoogleSignIn(auth, origin, next)`: calls `signInWithOAuth` with `redirectTo = ${origin}/auth/callback?next=${encodeURIComponent(safeNext(next))}`; returns `{ ok: true, url }` or `{ ok: false, error: "oauth_failed" }` when there is an error or no url.
- `signInWithPassword(auth, input: unknown)`: email must be trimmed, 3–254 characters with one `@`; password 8–72 characters; invalid → `{ ok: false, error: "invalid" }` without calling; auth error → `{ ok: false, error: "credentials" }` (the same message for wrong email or password); else `{ ok: true }`.
- `completeSignIn(auth, code, next)`: missing code or exchange error → `{ redirect: "/login?error=callback" }`; else `{ redirect: safeNext(next) }`.
- `signOut(auth)`: always `{ redirect: "/" }`, even when the call fails (the session cookie is cleared by the route either way).
- `LoginView`: a "Continue with Google" button (form posting to `/login/google`), an email and password form, a note that the first sign-in creates the account, links to `/terms` and `/privacy`, and the error message `login.error.<code>` when given.

## Failure modes
Every failure redirects or returns a code; no provider message reaches the page.

## Alternatives
Magic links: one more email dependency; Google covers school accounts.

## ADR impact
Follows decision 0001.
