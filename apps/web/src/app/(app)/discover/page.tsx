import { redirect } from "next/navigation";
import type { QuizAnswers } from "@waypoint/shared";
import { QuizView } from "@/components/quiz-view";
import { readFlash, resultRedirect } from "@/lib/actions/redirects";
import { submitQuizAction } from "@/lib/actions/student";
import { loadStudentContext } from "@/lib/app/student-page";
import { createStudentRepo } from "@/lib/data/student-repo";
import { createClient } from "@/lib/supabase/server";
import { asStudentRepoClient } from "@/lib/supabase/repo-client";

const EMPTY_ANSWERS: QuizAnswers = {
  interests: [],
  interestNotes: {},
  strengths: [],
  team: "",
  style: "",
  values: [],
  goals: [],
};

async function submitQuiz(formData: FormData) {
  "use server";
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/login");

  const repo = createStudentRepo(asStudentRepoClient(client), user.id);
  const profile = await repo.profile();
  const locale = profile.ok ? profile.value.language : "en";
  const result = await submitQuizAction(repo, formData, locale);
  redirect(resultRedirect("/discover", result));
}

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { repo, locale } = await loadStudentContext();
  const [result, params] = await Promise.all([repo.quizAnswers(), searchParams]);
  const flash = readFlash(params);
  const answers = result.ok && result.value !== null ? result.value : EMPTY_ANSWERS;

  return (
    <form action={submitQuiz}>
      <input type="hidden" name="answers" value={JSON.stringify(answers)} />
      <QuizView
        locale={locale}
        step={result.ok && result.value !== null ? "review" : 0}
        answers={answers}
        chat={{ messages: [] }}
        error={flash.error}
      />
    </form>
  );
}
