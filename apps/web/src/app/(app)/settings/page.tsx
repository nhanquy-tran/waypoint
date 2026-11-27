import { redirect } from "next/navigation";
import {
  CAMPUSES,
  type Campus,
  type ProfileErrorCode,
  type ProfileField,
} from "@waypoint/shared";
import {
  SettingsForm,
  type SettingsFormErrors,
  type SettingsFormProfile,
} from "@/components/settings-form";
import { readFlash, resultRedirect } from "@/lib/actions/redirects";
import { deleteAccountAction, saveSettingsAction } from "@/lib/actions/student";
import { loadStudentContext } from "@/lib/app/student-page";
import { createStudentRepo } from "@/lib/data/student-repo";
import { createClient } from "@/lib/supabase/server";
import { asStudentRepoClient } from "@/lib/supabase/repo-client";

const PROFILE_FIELDS: readonly ProfileField[] = [
  "displayName",
  "campus",
  "grade",
  "language",
];
const PROFILE_ERROR_CODES: readonly ProfileErrorCode[] = ["required", "too_long", "invalid"];

async function saveSettings(formData: FormData) {
  "use server";
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/login");

  const repo = createStudentRepo(asStudentRepoClient(client), user.id);
  const profile = await repo.profile();
  const locale = profile.ok ? profile.value.language : "en";
  const result = await saveSettingsAction(repo, formData, locale);
  redirect(resultRedirect("/settings", result));
}

async function deleteAccount(formData: FormData) {
  "use server";
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/login");

  const repo = createStudentRepo(asStudentRepoClient(client), user.id);
  const profile = await repo.profile();
  const locale = profile.ok ? profile.value.language : "en";
  const result = await deleteAccountAction(repo, formData, locale);
  redirect(resultRedirect("/settings", result));
}

function toCampus(value: string | null): Campus {
  return value !== null && (CAMPUSES as readonly string[]).includes(value)
    ? (value as Campus)
    : "Other";
}

function toSettingsErrors(fieldErrors: Record<string, string>): SettingsFormErrors {
  const errors: SettingsFormErrors = {};
  for (const field of PROFILE_FIELDS) {
    const code = fieldErrors[field];
    if (code !== undefined && (PROFILE_ERROR_CODES as readonly string[]).includes(code)) {
      errors[field] = code as ProfileErrorCode;
    }
  }
  return errors;
}

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { profile, locale } = await loadStudentContext();
  const flash = readFlash(await searchParams);

  const settingsProfile: SettingsFormProfile = profile.ok
    ? {
        email: profile.value.email,
        displayName: profile.value.displayName,
        campus: toCampus(profile.value.campus),
        grade: profile.value.grade ?? 10,
        language: profile.value.language,
      }
    : { email: "", displayName: "", campus: "Other", grade: 10, language: locale };

  return (
    <SettingsForm
      locale={locale}
      profile={settingsProfile}
      errors={toSettingsErrors(flash.fieldErrors)}
      error={flash.error}
      saveAction={saveSettings}
      deleteAction={deleteAccount}
    />
  );
}
