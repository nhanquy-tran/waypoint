import { redirect } from "next/navigation";
import { t } from "@waypoint/shared";
import { ActivitiesList } from "@/components/activities-list";
import { readFlash, resultRedirect } from "@/lib/actions/redirects";
import { activityFormAction } from "@/lib/actions/student";
import type { ActivityTab } from "@/lib/activities/view";
import { loadStudentContext } from "@/lib/app/student-page";
import { createStudentRepo } from "@/lib/data/student-repo";
import { createClient } from "@/lib/supabase/server";
import { asStudentRepoClient } from "@/lib/supabase/repo-client";

async function changeActivity(activityId: string, formData: FormData) {
  "use server";
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/login");

  const repo = createStudentRepo(asStudentRepoClient(client), user.id);
  const profile = await repo.profile();
  const locale = profile.ok ? profile.value.language : "en";
  formData.set("id", activityId);
  const result = await activityFormAction(repo, formData, locale);
  redirect(resultRedirect("/activities", result));
}

export default async function ActivitiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { repo, locale } = await loadStudentContext();
  const params = await searchParams;
  const flash = readFlash(params);

  const tabParam = typeof params.tab === "string" ? params.tab : "all";
  const tab: ActivityTab =
    tabParam === "saved" ||
    tabParam === "in_progress" ||
    tabParam === "completed"
      ? tabParam
      : "all";
  const query = typeof params.query === "string" ? params.query : "";

  const [activities, saved] = await Promise.all([
    repo.activities(),
    repo.saved(),
  ]);

  return (
    <>
      <h1>{t(locale, "activities.title")}</h1>
      <ActivitiesList
        locale={locale}
        activities={activities.ok ? activities.value : []}
        saved={saved.ok ? saved.value : {}}
        tab={tab}
        query={query}
        action={changeActivity}
        error={flash.error}
      />
    </>
  );
}
