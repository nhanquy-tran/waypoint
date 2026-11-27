Depends on: #6, #10, #11, #12, #37, #38, #39
Touches: student-repo

# Student data repository

Implements #120.

## Why
The student pages need one place that reads and writes their data through the user's own Supabase session (RLS applies), maps rows to the shapes the views use, and turns errors into results.

## What changes
- `apps/web/src/lib/data/student-repo.ts`: `createStudentRepo(client)`.
- `apps/web/src/lib/data/fake-supabase.ts` (test helper): a fake client that records calls and returns configured results.
- Tests in `apps/web/src/lib/data/student-repo.test.ts`.

## Out of scope
- Pages and server actions (#121), staff data.
