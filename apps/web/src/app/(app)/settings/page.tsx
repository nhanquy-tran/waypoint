import { redirect } from "next/navigation";
import { CAMPUSES, type Campus } from "@waypoint/shared";
import { SettingsForm, type SettingsFormProfile } from "@/components/settings-form";
import { saveSettingsAction } from "@/lib/actions/student";
import { loadStudentContext } from "@/lib/app/student-page";
import { createStudentRepo } from "@/lib/data/student-repo";
import { createClient } from "@/lib/supabase/server";
import { asStudentRepoClient } from "@/lib/supabase/repo-client";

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
  await saveSettingsAction(repo, formData, locale);
  redirect("/settings");
}

function toCampus(value: string | null): Campus {
  return value !== null && (CAMPUSES as readonly string[]).includes(value)
    ? (value as Campus)
    : "Other";
}

export default async function SettingsPage() {
  const { profile, locale } = await loadStudentContext();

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
    <form action={saveSettings}>
      <SettingsForm locale={locale} profile={settingsProfile} />
    </form>
  );
}
