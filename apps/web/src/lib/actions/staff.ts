import type { StudentRepoClient } from "../data/student-repo";

// Server actions behind the counselor, partner and admin pages. Each action takes
// the caller's Supabase client plus the submitted form data (and the caller's own
// id where the write records it) and returns a typed result; it never throws.

export type StaffActionResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export async function reviewAction(
  _client: StudentRepoClient,
  _userId: string,
  _formData: FormData,
): Promise<StaffActionResult> {
  throw new Error("not implemented");
}

export async function organisationAction(
  _client: StudentRepoClient,
  _userId: string,
  _formData: FormData,
): Promise<StaffActionResult> {
  throw new Error("not implemented");
}

export async function partnerActivityAction(
  _client: StudentRepoClient,
  _formData: FormData,
): Promise<StaffActionResult> {
  throw new Error("not implemented");
}

export async function roleChangeAction(
  _client: StudentRepoClient,
  _formData: FormData,
): Promise<StaffActionResult> {
  throw new Error("not implemented");
}
