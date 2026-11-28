import { redirect } from "next/navigation";
import { studentShape, t, themeShape } from "@waypoint/shared";
import { CareerMapView } from "@/components/career-map-view";
import { readFlash, resultRedirect } from "@/lib/actions/redirects";
import { regenerateMapAction, regenerateMapDeps } from "@/lib/actions/student";
import { loadStudentContext } from "@/lib/app/student-page";
import { createStudentRepo } from "@/lib/data/student-repo";
import { createClient } from "@/lib/supabase/server";
import { asStudentRepoClient } from "@/lib/supabase/repo-client";

async function regenerateMap(formData: FormData) {
  "use server";
  void formData;
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/login");

  const repo = createStudentRepo(asStudentRepoClient(client), user.id);
  const profile = await repo.profile();
  const locale = profile.ok ? profile.value.language : "en";
  const result = await regenerateMapAction(repo, locale, regenerateMapDeps(repo));
  redirect(resultRedirect("/career-map", result));
}

const REGENERATE_ERRORS = {
  quota: "careerMap.error.quota",
  ai_unavailable: "careerMap.error.aiUnavailable",
  no_answers: "careerMap.error.noAnswers",
  map_failed: "careerMap.error.failed",
  unavailable: "careerMap.error.failed",
} as const;

export default async function CareerMapPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { repo, locale } = await loadStudentContext();
  const flash = readFlash(await searchParams);
  const errorKey =
    flash.error !== null && flash.error in REGENERATE_ERRORS
      ? REGENERATE_ERRORS[flash.error as keyof typeof REGENERATE_ERRORS]
      : null;
  const [latest, answers] = await Promise.all([repo.latestMap(), repo.quizAnswers()]);
  if (!latest.ok || latest.value === null) redirect("/discover");

  const interests = answers.ok && answers.value !== null ? answers.value.interests : [];
  const strengths = answers.ok && answers.value !== null ? answers.value.strengths : [];
  const student = studentShape({ strengths, interests });
  const theme = themeShape(latest.value.map.themes.map((entry) => entry.axes));

  return (
    <>
      <CareerMapView
        locale={locale}
        map={latest.value.map}
        source={latest.value.source}
        studentShape={student}
        themeShape={theme}
      />
      {errorKey !== null && <p role="alert">{t(locale, errorKey)}</p>}
      <form action={regenerateMap}>
        <button type="submit">{t(locale, "careerMap.regenerate")}</button>
        <p>{t(locale, "careerMap.regenerateLimit")}</p>
      </form>
    </>
  );
}
