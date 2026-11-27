import type { Question } from "@waypoint/shared";

function isKnown(question: Question, optionId: string): boolean {
  return question.options.some((option) => option.id === optionId);
}

export function toggleOption(
  question: Question,
  current: string[],
  optionId: string,
): string[] {
  if (!isKnown(question, optionId)) return current;

  if (question.kind === "single") return [optionId];

  if (current.includes(optionId)) {
    return current.filter((id) => id !== optionId);
  }
  if (current.length >= question.max) return current;
  return [...current, optionId];
}

export function canContinue(question: Question, current: string[]): boolean {
  const chosen = [...new Set(current.filter((id) => isKnown(question, id)))];
  return chosen.length >= question.min && chosen.length <= question.max;
}
