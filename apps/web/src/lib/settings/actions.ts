import type { ProfileErrorCode, ProfileField, ValidatedProfile } from "@waypoint/shared";

export type SaveSettingsResult =
  | { ok: true }
  | { ok: false; errors: Partial<Record<ProfileField, ProfileErrorCode>> }
  | { ok: false; error: "save_failed" };

export type DeleteAccountResult =
  | { ok: true }
  | { ok: false; error: "confirm" | "delete_failed" };

export async function saveSettings(
  _deps: { updateProfile(value: ValidatedProfile): Promise<void> },
  _input: unknown,
): Promise<SaveSettingsResult> {
  throw new Error("not implemented");
}

export async function deleteAccount(
  _deps: { deleteMyAccount(confirmation: string): Promise<void> },
  _confirmation: string,
): Promise<DeleteAccountResult> {
  throw new Error("not implemented");
}
