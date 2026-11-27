import { redirect } from "next/navigation";
import { gettingStarted } from "@waypoint/shared";
import { ProgressView } from "@/components/progress-view";
import { readFlash, resultRedirect } from "@/lib/actions/redirects";
import { reflectionAction } from "@/lib/actions/student";
import { loadGettingStarted, loadStudentContext } from "@/lib/app/student-page";
import { createStudentRepo } from "@/lib/data/student-repo";
import { createClient } from "@/lib/supabase/server";
import { asStudentRepoClient } from "@/lib/supabase/repo-client";

async function addReflection(formData: FormData) {
  "use server";
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/login");

  const repo = createStudentRepo(asStudentRepoClient(client), user.id);
  const profile = await repo.profile();
  const locale = profile.ok ? profile.value.language : "en";
  const result = await reflectionAction(repo, formData, locale);
  redirect(resultRedirect("/progress", result));
}

export default async function ProgressPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { repo, locale, profile } = await loadStudentContext();
  const [state, counts, reflections, note, params] = await Promise.all([
    loadGettingStarted(repo, profile),
    repo.counts(),
    repo.reflections(),
    repo.reviewNote(),
    searchParams,
  ]);
  const flash = readFlash(params);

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
      action={addReflection}
      error={flash.error}
    />
  );
}
