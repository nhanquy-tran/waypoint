import { validateProfile } from "@waypoint/shared";
import type { ProfileErrorCode, ProfileField, ValidatedProfile } from "@waypoint/shared";

export type SaveSettingsResult =
  | { ok: true }
  | { ok: false; errors: Partial<Record<ProfileField, ProfileErrorCode>> }
  | { ok: false; error: "save_failed" };

export type DeleteAccountResult =
  | { ok: true }
  | { ok: false; error: "confirm" | "delete_failed" };

export async function saveSettings(
  deps: { updateProfile(value: ValidatedProfile): Promise<void> },
  input: unknown,
): Promise<SaveSettingsResult> {
  const result = validateProfile(input);
  if (!result.ok) {
    return { ok: false, errors: result.errors };
  }
  try {
    await deps.updateProfile(result.value);
    return { ok: true };
  } catch {
    return { ok: false, error: "save_failed" };
  }
}

export async function deleteAccount(
  deps: { deleteMyAccount(confirmation: string): Promise<void> },
  confirmation: string,
): Promise<DeleteAccountResult> {
  if (confirmation !== "DELETE") {
    return { ok: false, error: "confirm" };
  }
  try {
    await deps.deleteMyAccount(confirmation);
    return { ok: true };
  } catch {
    return { ok: false, error: "delete_failed" };
  }
}
