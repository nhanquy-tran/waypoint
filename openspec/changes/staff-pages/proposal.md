Depends on: #104, #105, #119, #121
Touches: staff-pages

# Staff pages

Implements #122.

## Why
Counselors, partners and admins need working pages behind the views built in #104 and #105.

## What changes
- `apps/web/src/lib/actions/staff.ts`: `reviewAction`, `organisationAction`, `partnerActivityAction`, `roleChangeAction`, each `(client, formData)` returning a typed result.
- Page routes (thin): `(app)/counselor`, `(app)/counselor/students/[id]`, `(app)/partner`, `(app)/admin`.
- Tests in `apps/web/src/lib/actions/staff.test.ts` with the fake Supabase client (#120).

## Out of scope
- Exports, audit log page, partner activity deletion.
