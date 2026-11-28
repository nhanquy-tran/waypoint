import { redirect } from "next/navigation";
import { QUESTIONS } from "@waypoint/shared";
import { QuizView } from "@/components/quiz-view";
import { readFlash, resultRedirect } from "@/lib/actions/redirects";
import { submitQuizAction } from "@/lib/actions/student";
import { loadStudentContext } from "@/lib/app/student-page";
import { createStudentRepo } from "@/lib/data/student-repo";
import {
  applyStep,
  decodeDraft,
  encodeDraft,
  nextStepFrom,
  showSavedReview,
  type Draft,
} from "@/lib/quiz/draft";
import { createClient } from "@/lib/supabase/server";
import { asStudentRepoClient } from "@/lib/supabase/repo-client";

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

function firstString(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseStep(value: string | undefined): number {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 0) return 0;
  return Math.min(parsed, QUESTIONS.length - 1);
}

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { repo, locale } = await loadStudentContext();
  const [result, params] = await Promise.all([repo.quizAnswers(), searchParams]);
  const flash = readFlash(params);
  const saved = result.ok && result.value !== null ? result.value : null;

  if (saved && showSavedReview(params)) {
    return (
      <form action={submitQuiz}>
        <input type="hidden" name="answers" value={JSON.stringify(saved)} />
        <QuizView
          locale={locale}
          step="review"
          answers={saved}
          chat={{ messages: [] }}
          error={flash.error}
        />
      </form>
    );
  }

  const go = (() => {
    const value = firstString(params.go);
    return value === "next" || value === "back" ? value : undefined;
  })();

  const opt = Array.isArray(params.opt)
    ? params.opt
    : params.opt !== undefined
      ? [params.opt]
      : [];

  const notes: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    if (!key.startsWith("note-")) continue;
    const note = firstString(value);
    if (note !== undefined) notes[key] = note;
  }

  let draft: Draft = decodeDraft(firstString(params.draft));
  const currentStep = parseStep(firstString(params.step));
  let step: number | "review" = currentStep;

  if (go !== undefined) {
    const question = QUESTIONS[currentStep];
    const nextDraft = applyStep(draft, question.id, opt, notes);
    step = nextStepFrom(currentStep, go, nextDraft);
    draft = nextDraft;
  }

  if (step === "review") {
    return (
      <form action={submitQuiz}>
        <input type="hidden" name="answers" value={JSON.stringify(draft)} />
        <QuizView
          locale={locale}
          step="review"
          answers={draft}
          chat={{ messages: [] }}
          error={flash.error}
        />
      </form>
    );
  }

  return (
    <form method="get" action="/discover">
      <input type="hidden" name="step" value={step} />
      <input type="hidden" name="draft" value={encodeDraft(draft)} />
      <QuizView
        locale={locale}
        step={step}
        answers={draft}
        chat={{ messages: [] }}
        error={flash.error}
      />
    </form>
  );
}
