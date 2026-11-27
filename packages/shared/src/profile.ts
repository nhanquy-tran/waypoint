import { z } from "zod";

export const CAMPUSES = [
  "Central Park",
  "Times City",
  "Grand Park",
  "Ocean Park",
  "Smart City",
  "Star City",
  "Metropolis",
  "Other",
] as const;

export type Campus = (typeof CAMPUSES)[number];

export type ProfileField = "displayName" | "campus" | "grade" | "language";
export type ProfileErrorCode = "required" | "too_long" | "invalid";

export type ValidatedProfile = {
  displayName: string;
  campus: Campus;
  grade: number;
  language: "en" | "vi";
};

export type ValidateProfileResult =
  | { ok: true; value: ValidatedProfile }
  | { ok: false; errors: Partial<Record<ProfileField, ProfileErrorCode>> };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isMissing = (value: unknown): value is null | undefined =>
  value === null || value === undefined;

const campusSchema = z.enum(CAMPUSES);

const gradeSchema = z.union([
  z.number().int().min(6).max(12),
  z
    .string()
    .transform((raw) => Number(raw))
    .pipe(z.number().int().min(6).max(12)),
]);

const languageSchema = z.enum(["en", "vi"]);

export function validateProfile(input: unknown): ValidateProfileResult {
  const record = isRecord(input) ? input : {};
  const errors: Partial<Record<ProfileField, ProfileErrorCode>> = {};

  let displayName = "";
  let campus: Campus | undefined;
  let grade = 0;
  let language: "en" | "vi" | undefined;

  const rawName = record.displayName;
  if (isMissing(rawName)) {
    errors.displayName = "required";
  } else if (typeof rawName !== "string") {
    errors.displayName = "invalid";
  } else {
    const trimmed = rawName.trim();
    if (trimmed.length === 0) {
      errors.displayName = "required";
    } else if (trimmed.length > 80) {
      errors.displayName = "too_long";
    } else {
      displayName = trimmed;
    }
  }

  const rawCampus = record.campus;
  if (isMissing(rawCampus)) {
    errors.campus = "required";
  } else {
    const parsed = campusSchema.safeParse(rawCampus);
    if (parsed.success) {
      campus = parsed.data;
    } else {
      errors.campus = "invalid";
    }
  }

  const rawGrade = record.grade;
  if (isMissing(rawGrade)) {
    errors.grade = "required";
  } else {
    const parsed = gradeSchema.safeParse(rawGrade);
    if (parsed.success) {
      grade = parsed.data;
    } else {
      errors.grade = "invalid";
    }
  }

  const rawLanguage = record.language;
  if (isMissing(rawLanguage)) {
    errors.language = "required";
  } else {
    const parsed = languageSchema.safeParse(rawLanguage);
    if (parsed.success) {
      language = parsed.data;
    } else {
      errors.language = "invalid";
    }
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      displayName,
      campus: campus as Campus,
      grade,
      language: language as "en" | "vi",
    },
  };
}
