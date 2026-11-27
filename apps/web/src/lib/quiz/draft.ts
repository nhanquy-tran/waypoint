import type { QuestionId, QuizAnswers } from "@waypoint/shared";

export type Draft = Partial<QuizAnswers>;

export function encodeDraft(draft: Draft): string {
  throw new Error("not implemented");
}

export function decodeDraft(value: unknown): Draft {
  throw new Error("not implemented");
}

export function applyStep(
  draft: Draft,
  questionId: QuestionId,
  values: string[],
  notes: Record<string, string>,
): Draft {
  throw new Error("not implemented");
}

export function nextStepFrom(
  step: number,
  go: "next" | "back",
  draft: Draft,
): number | "review" {
  throw new Error("not implemented");
}
