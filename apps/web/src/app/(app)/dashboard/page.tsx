import { DashboardView } from "@/components/dashboard-view";
import { loadGettingStarted, loadStudentContext } from "@/lib/app/student-page";

export default async function DashboardPage() {
  const { repo, name, locale, profile } = await loadStudentContext();
  const [state, counts] = await Promise.all([
    loadGettingStarted(repo, profile),
    repo.counts(),
  ]);

  return (
    <DashboardView
      locale={locale}
      name={name}
      state={state}
      counts={
        counts.ok
          ? counts.value
          : { quizzes: 0, mapsViewed: 0, saved: 0, completed: 0, reflections: 0, connections: 0 }
      }
    />
  );
}
