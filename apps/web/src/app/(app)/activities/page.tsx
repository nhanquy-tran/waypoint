import { ActivitiesList } from "@/components/activities-list";
import type { ActivityTab } from "@/lib/activities/view";
import { loadStudentContext } from "@/lib/app/student-page";

export default async function ActivitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[]; query?: string | string[] }>;
}) {
  const { repo, locale } = await loadStudentContext();
  const params = await searchParams;

  const tabParam = typeof params.tab === "string" ? params.tab : "all";
  const tab: ActivityTab =
    tabParam === "saved" || tabParam === "in_progress" || tabParam === "completed"
      ? tabParam
      : "all";
  const query = typeof params.query === "string" ? params.query : "";

  const [activities, saved] = await Promise.all([repo.activities(), repo.saved()]);

  return (
    <ActivitiesList
      locale={locale}
      activities={activities.ok ? activities.value : []}
      saved={saved.ok ? saved.value : {}}
      tab={tab}
      query={query}
    />
  );
}
