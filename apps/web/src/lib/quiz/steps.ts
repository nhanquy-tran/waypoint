import type { Question } from "@waypoint/shared";

export function toggleOption(
  _question: Question,
  _current: string[],
  _optionId: string,
): string[] {
  throw new Error("not implemented");
}

export function canContinue(_question: Question, _current: string[]): boolean {
  throw new Error("not implemented");
}
