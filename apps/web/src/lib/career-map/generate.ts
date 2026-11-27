import type { CareerMap, QuizAnswers } from "@waypoint/shared";

export type Deps = {
  consumeMapQuota(): Promise<number>;
  callModel(req: { system: string; user: string }): Promise<string>;
  saveMap(source: "ai" | "rules", map: CareerMap): Promise<void>;
  log(event: string, detail: string): void;
};

export function buildCareerMapPrompt(
  answers: QuizAnswers,
  locale: "en" | "vi",
): { system: string; user: string } {
  throw new Error("not implemented");
}

export async function generateCareerMap(
  deps: Deps,
  answers: QuizAnswers,
  locale: "en" | "vi",
): Promise<{ source: "ai" | "rules"; map: CareerMap }> {
  throw new Error("not implemented");
}
