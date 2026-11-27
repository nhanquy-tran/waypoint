import type { StudentRepo } from "../data/student-repo";

// Form-data server actions behind the student pages. Every action takes the
// repository plus the submitted FormData and the student's locale, and returns a
// typed result; it never throws. (Stub: implemented in a later step.)

export type ActionResult =
  | { ok: true; redirect?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export async function saveSettingsAction(
  repo: StudentRepo,
  formData: FormData,
  locale: "en" | "vi",
): Promise<ActionResult> {
  throw new Error("not implemented");
}

export async function deleteAccountAction(
  repo: StudentRepo,
  formData: FormData,
  locale: "en" | "vi",
): Promise<ActionResult> {
  throw new Error("not implemented");
}

export async function submitQuizAction(
  repo: StudentRepo,
  formData: FormData,
  locale: "en" | "vi",
): Promise<ActionResult> {
  throw new Error("not implemented");
}

export async function activityFormAction(
  repo: StudentRepo,
  formData: FormData,
  locale: "en" | "vi",
): Promise<ActionResult> {
  throw new Error("not implemented");
}

export async function reflectionAction(
  repo: StudentRepo,
  formData: FormData,
  locale: "en" | "vi",
): Promise<ActionResult> {
  throw new Error("not implemented");
}

export async function introAction(
  repo: StudentRepo,
  formData: FormData,
  locale: "en" | "vi",
): Promise<ActionResult> {
  throw new Error("not implemented");
}

export async function answerIntroAction(
  repo: StudentRepo,
  formData: FormData,
  locale: "en" | "vi",
): Promise<ActionResult> {
  throw new Error("not implemented");
}

export async function linkupProfileAction(
  repo: StudentRepo,
  formData: FormData,
  locale: "en" | "vi",
): Promise<ActionResult> {
  throw new Error("not implemented");
}
