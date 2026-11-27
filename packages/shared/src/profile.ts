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

export function validateProfile(input: unknown): ValidateProfileResult {
  throw new Error("not implemented");
}
