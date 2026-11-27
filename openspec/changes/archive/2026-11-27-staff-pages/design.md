# Design

## Data model
None new; all calls use the staff member's own session, so RLS and the database functions enforce roles.

## Contracts
- `reviewAction(client, userId, formData)`: `studentId`, `status` (`reviewed` | `needs_discussion`, else `invalid`), `note` (≤ 1000 after trimming); upsert into `map_reviews` on `student_id` with `counselor_id = userId`.
- `organisationAction(client, userId, formData)`: name 1–80, logo emoji ≤ 8, blurb ≤ 300, contact email ≤ 120, website empty or starting with `https://`; insert when the form has no `id`, else update by id; invalid fields → `invalid` with field errors, no call.
- `partnerActivityAction(client, formData)`: title 1–120, summary ≤ 500, category from the seven of #11, commitment ≤ 60, at most 8 comma-separated skills; insert with `is_example = false` and the partner's `organisationId`, or update by `id`.
- `roleChangeAction(client, formData)`: `userId` and `role` (one of the four, else `invalid`); `rpc("admin_set_role", { p_target, p_role })`.
- Errors map like the student repository (`23505` duplicate, `42501` forbidden, `23514` invalid, else unavailable); actions never throw.
- Pages load with the caller's session: counselor cohort (`counselor_cohort_summary`, profiles, latest maps, reviews, saved counts), student detail, partner organisation and `partner_activity_stats`, admin `admin_overview` and profiles.

## Failure modes
Database refusals surface as `forbidden`; nothing uses the service role.

## Alternatives
An admin API with the service key: broader power than needed; the definer functions already check roles.

## ADR impact
Follows decision 0004.
