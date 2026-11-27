import type { Campus, ProfileErrorCode, ProfileField } from "@waypoint/shared";

export type SettingsFormProfile = {
  email: string;
  displayName: string;
  campus: Campus;
  grade: number;
  language: "en" | "vi";
};

export type SettingsFormErrors = Partial<Record<ProfileField, ProfileErrorCode>>;

export function SettingsForm(_props: {
  locale: "en" | "vi";
  profile: SettingsFormProfile;
  errors?: SettingsFormErrors;
}): never {
  throw new Error("not implemented");
}
