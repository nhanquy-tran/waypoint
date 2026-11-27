import type { RepoQueryResult, StudentRepoClient } from "../data/student-repo";

// Server actions behind the counselor, partner and admin pages. Each action takes
// the caller's Supabase client plus the submitted form data (and the caller's own
// id where the write records it) and returns a typed result; it never throws.

export type StaffActionResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

const REVIEW_STATUSES = ["reviewed", "needs_discussion"];
const ROLES = ["student", "counselor", "partner", "admin"];
export const ACTIVITY_CATEGORIES = [
  "arts",
  "technology",
  "academic",
  "service",
  "leadership",
  "business",
  "sports",
];

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function parseList(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function errorCode(error: { code: string; message: string } | null): string | null {
  if (!error) return null;
  if (error.code === "23505") return "duplicate";
  if (error.code === "42501") return "forbidden";
  if (error.code === "23514") return "invalid";
  return "unavailable";
}

async function write(run: () => PromiseLike<RepoQueryResult>): Promise<StaffActionResult> {
  try {
    const { error } = await run();
    const mapped = errorCode(error);
    return mapped ? { ok: false, error: mapped } : { ok: true };
  } catch {
    return { ok: false, error: "unavailable" };
  }
}

async function writeUpdate(run: () => PromiseLike<RepoQueryResult>): Promise<StaffActionResult> {
  try {
    const { data, error } = await run();
    const mapped = errorCode(error);
    if (mapped) return { ok: false, error: mapped };
    if (!Array.isArray(data) || data.length === 0) return { ok: false, error: "not_found" };
    return { ok: true };
  } catch {
    return { ok: false, error: "unavailable" };
  }
}

export async function reviewAction(
  client: StudentRepoClient,
  userId: string,
  formData: FormData,
): Promise<StaffActionResult> {
  const studentId = readField(formData, "studentId").trim();
  const status = readField(formData, "status").trim();
  const note = readField(formData, "note").trim();
  if (studentId.length === 0 || !REVIEW_STATUSES.includes(status) || note.length > 1000) {
    return { ok: false, error: "invalid" };
  }
  return write(() =>
    client.from("map_reviews").upsert(
      { student_id: studentId, counselor_id: userId, status, note },
      { onConflict: "student_id" },
    ),
  );
}

export async function organisationAction(
  client: StudentRepoClient,
  userId: string,
  formData: FormData,
): Promise<StaffActionResult> {
  const id = readField(formData, "id").trim();
  const name = readField(formData, "name").trim();
  const logoEmoji = readField(formData, "logoEmoji").trim();
  const blurb = readField(formData, "blurb").trim();
  const contactEmail = readField(formData, "contactEmail").trim();
  const website = readField(formData, "website").trim();

  const fieldErrors: Record<string, string> = {};
  if (name.length < 1 || name.length > 80) fieldErrors.name = "invalid";
  if (logoEmoji.length > 8) fieldErrors.logoEmoji = "invalid";
  if (blurb.length > 300) fieldErrors.blurb = "invalid";
  if (contactEmail.length > 120) fieldErrors.contactEmail = "invalid";
  if (website.length > 0 && !website.startsWith("https://")) fieldErrors.website = "invalid";
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, error: "invalid", fieldErrors };
  }

  const values = {
    name,
    logo_emoji: logoEmoji,
    blurb,
    contact_email: contactEmail,
    website,
  };
  if (id.length === 0) {
    return write(() => client.from("organisations").insert({ ...values, owner_id: userId }));
  }
  return writeUpdate(() => client.from("organisations").update(values).eq("id", id).select());
}

export async function partnerActivityAction(
  client: StudentRepoClient,
  formData: FormData,
): Promise<StaffActionResult> {
  const id = readField(formData, "id").trim();
  const title = readField(formData, "title").trim();
  const summary = readField(formData, "summary").trim();
  const category = readField(formData, "category").trim();
  const commitment = readField(formData, "commitment").trim();
  const skills = parseList(readField(formData, "skills"));
  const organisationId = readField(formData, "organisationId").trim();

  if (
    title.length < 1 ||
    title.length > 120 ||
    summary.length > 500 ||
    !ACTIVITY_CATEGORIES.includes(category) ||
    commitment.length > 60 ||
    skills.length > 8 ||
    organisationId.length === 0
  ) {
    return { ok: false, error: "invalid" };
  }

  const base = { title, summary, category, commitment, skills };
  if (id.length === 0) {
    return write(() =>
      client.from("activities").insert({
        ...base,
        organisation_id: organisationId,
        is_example: false,
      }),
    );
  }
  return writeUpdate(() => client.from("activities").update(base).eq("id", id).select());
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

export async function roleChangeAction(
  client: StudentRepoClient,
  formData: FormData,
): Promise<StaffActionResult> {
  const userId = readField(formData, "userId").trim();
  const role = readField(formData, "role").trim();
  if (userId.length === 0 || !ROLES.includes(role)) {
    return { ok: false, error: "invalid" };
  }
  return write(() => client.rpc("admin_set_role", { p_target: userId, p_role: role }));
}
