import type { QuizAnswers } from "@waypoint/shared";
import { QuizView } from "@/components/quiz-view";
import { loadStudentContext } from "@/lib/app/student-page";

const EMPTY_ANSWERS: QuizAnswers = {
  interests: [],
  interestNotes: {},
  strengths: [],
  team: "",
  style: "",
  values: [],
  goals: [],
};

export default async function DiscoverPage() {
  const { repo, locale } = await loadStudentContext();
  const result = await repo.quizAnswers();

  return (
    <QuizView
      locale={locale}
      step={result.ok && result.value !== null ? "review" : 0}
      answers={result.ok && result.value !== null ? result.value : EMPTY_ANSWERS}
      chat={{ messages: [] }}
    />
  );
}
