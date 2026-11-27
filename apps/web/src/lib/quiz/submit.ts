import type { CareerMap, QuizAnswers } from "@waypoint/shared";

export type Deps = {
  saveAnswers(answers: QuizAnswers): Promise<void>;
  generate(
    answers: QuizAnswers,
    locale: "en" | "vi",
  ): Promise<{ source: "ai" | "rules"; map: CareerMap }>;
};

export type SubmitResult =
  | { ok: false; errors: Record<string, string> }
  | { ok: false; error: "save_failed" | "map_failed" }
  | { ok: true; source: "ai" | "rules"; map: CareerMap };

export function submitQuiz(
  _deps: Deps,
  _input: unknown,
  _locale: "en" | "vi",
): Promise<SubmitResult> {
  throw new Error("not implemented");
}
