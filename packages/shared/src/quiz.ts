export type QuestionId =
  | "interests"
  | "strengths"
  | "team"
  | "style"
  | "values"
  | "goals";

export interface Question {
  id: QuestionId;
  options: { id: string; label: { en: string; vi: string } }[];
  label: { en: string; vi: string };
}

export type QuizAnswers = {
  interests: string[];
  interestNotes: Record<string, string>;
  strengths: string[];
  team: string;
  style: string;
  values: string[];
  goals: string[];
};

export type QuizErrorCode =
  | "required"
  | "too_many"
  | "unknown_option"
  | "duplicate"
  | "invalid";

export type ValidateAnswersResult =
  | { ok: true; value: QuizAnswers }
  | { ok: false; errors: Partial<Record<QuestionId | "interestNotes", QuizErrorCode>> };

export const QUESTIONS: Question[] = [];

export function validateAnswers(_input: unknown): ValidateAnswersResult {
  throw new Error("not implemented");
}
