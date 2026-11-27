# Design

## Data model
None.

## Contracts
- `resultRedirect(page: string, result)`: an ok result with `redirect` returns that path; an ok result without one returns `page` with `?ok=1`; a failed result returns `page` with `?error=<code>` and, when there are field errors, `&field_<name>=<code>` for each, sorted by field name. `page` must start with `/` (else `/dashboard`); values are URL-encoded.
- `readFlash(searchParams: Record<string, string | string[] | undefined>)`: returns `{ ok: boolean; error: string | null; fieldErrors: Record<string, string> }`, taking the first value of arrays, accepting only codes matching `^[a-z_]{1,40}$` (others ignored).
- Pages: each form posts to an inline server action that builds the repository for the signed-in user, calls the matching action from `lib/actions/student.ts`, then `redirect(resultRedirect(page, result))`. Each page reads `readFlash(searchParams)` and passes errors to its view (settings field errors, discover `map_failed` with a retry button, others a short message from the dictionary).

## Failure modes
Every outcome ends in a redirect with a safe code; no error text from the database reaches the page.

## Alternatives
Client components with `useActionState`: more client code; redirects keep pages server-rendered.

## ADR impact
Follows decision 0005.
