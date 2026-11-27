# Notes — sign-in

## What changed

- `apps/web/src/lib/auth/flows.ts`: implemented `safeNext`, `startGoogleSignIn`, `signInWithPassword`, `completeSignIn`, `signOut`. The `AuthClient` type is unchanged (it matches `supabase.auth`).
- `apps/web/src/components/login-view.tsx`: `LoginView` renders the Google form (`action="/login/google"`, plus a hidden `next` input when given), the email/password form (inputs named `email`/`password`), the first-sign-in note, links to `/terms` and `/privacy`, and the `login.error.<code>` message for a known error code. It accepts `next?` so the login page can carry the guarded path through to the Google route.
- `packages/shared/src/i18n.ts`: added `login.google`, `login.email`, `login.password`, `login.submit`, `login.firstSignIn`, and `login.error.{invalid,credentials,oauth_failed,callback}` in English and Vietnamese.
- Thin routes: `apps/web/src/app/login/page.tsx` (reads `error`/`next`/`lang`), `apps/web/src/app/login/google/route.ts` (POST → `startGoogleSignIn`), `apps/web/src/app/auth/callback/route.ts` (GET → `completeSignIn`), `apps/web/src/app/auth/signout/route.ts` (POST → `signOut`).

## How each scenario is verified

- **safe and unsafe targets** (`flows.test.ts`): `safeNext` returns `/career-map` for the safe path and `/dashboard` for `//evil.example`, `https://evil.example`, `/\evil`, `undefined`. Passes.
- **start and failure** (`flows.test.ts`): the Google flow builds `redirectTo` `https://app.example/auth/callback?next=%2Fdashboard` (the unsafe `//evil` is collapsed first), returns the OAuth url on success and `oauth_failed` on error/no url. Passes.
- **invalid, wrong and right** (`flows.test.ts`): malformed email is refused without a client call (`invalid`), a client error maps to `credentials`, and a good password returns `ok`. Passes.
- **callback and sign-out** (`flows.test.ts`): good exchange → `/progress`, exchange error and missing code → `/login?error=callback`, and a failing sign-out still redirects to `/`. Passes.
- **Vietnamese login with an error** (`login-view.test.tsx`): renders `login.google` and `login.error.credentials` in Vietnamese, inputs named `email` and `password`, and links to `/terms` and `/privacy`. Passes.

`npm run check` (typecheck + lint + 222 tests) and `npm run build` both pass.

## Test concerns

None.

## Docs to update

- `openspec/specs/sign-in/spec.md` will be created on archive from the delta spec (this is the first `sign-in` capability).

## Notes for review

- The proposal lists no POST route for the email/password form, so `signInWithPassword` is delivered and tested here but not yet wired to a route; the form renders with `method="post"` (no `action`) ready for a follow-up. Google is the only sign-in path wired end-to-end in this change.
