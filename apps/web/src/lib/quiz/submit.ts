import type { CareerMap, QuizAnswers, ValidateAnswersResult } from "@waypoint/shared";
import { validateAnswers } from "@waypoint/shared";

export type Deps = {
  saveAnswers(answers: QuizAnswers): Promise<void>;
  generate(
    answers: QuizAnswers,
    locale: "en" | "vi",
  ): Promise<{ source: "ai" | "rules"; map: CareerMap }>;
};

type ValidationErrors = Extract<ValidateAnswersResult, { ok: false }>["errors"];

export type SubmitResult =
  | { ok: false; errors: ValidationErrors }
  | { ok: false; error: "save_failed" | "map_failed" }
  | { ok: true; source: "ai" | "rules"; map: CareerMap };

export async function submitQuiz(
  deps: Deps,
  input: unknown,
  locale: "en" | "vi",
): Promise<SubmitResult> {
  const validated = validateAnswers(input);
  if (!validated.ok) {
    return { ok: false, errors: validated.errors };
  }

  const answers = validated.value;
  try {
    await deps.saveAnswers(answers);
  } catch {
    return { ok: false, error: "save_failed" };
  }

  try {
    return { ok: true, ...(await deps.generate(answers, locale)) };
  } catch {
    return { ok: false, error: "map_failed" };
  }
}
