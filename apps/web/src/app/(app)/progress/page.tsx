import { gettingStarted } from "@waypoint/shared";
import { ProgressView } from "@/components/progress-view";
import { loadGettingStarted, loadStudentContext } from "@/lib/app/student-page";

export default async function ProgressPage() {
  const { repo, locale, profile } = await loadStudentContext();
  const [state, counts, reflections, note] = await Promise.all([
    loadGettingStarted(repo, profile),
    repo.counts(),
    repo.reflections(),
    repo.reviewNote(),
  ]);

  const progress = gettingStarted(state);
  const completionPercent = (progress.doneCount / progress.total) * 100;

  return (
    <ProgressView
      locale={locale}
      completionPercent={completionPercent}
      counts={
        counts.ok
          ? counts.value
          : { reflections: 0, completed: 0, quizzes: 0, mapsViewed: 0, saved: 0 }
      }
      reflections={reflections.ok ? reflections.value : []}
      counselorNote={note.ok ? note.value : null}
      today={new Date()}
    />
  );
}
