import type { QuizAnswers } from "@waypoint/shared";

export type QuizViewProps = {
  locale: "en" | "vi";
  step: number | "review";
  answers: QuizAnswers;
  chat: { messages: { role: string; text: string }[] };
};

export function QuizView(_props: QuizViewProps): never {
  throw new Error("not implemented");
}
