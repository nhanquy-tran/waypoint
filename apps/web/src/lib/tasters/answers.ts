import type { Taster } from "@waypoint/shared";

type Params = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function tasterAnswersFromParams(
  taster: Taster,
  params: Params,
): { answers: Record<string, string | string[]>; checked: boolean } {
  const checked = params.check !== undefined;
  const answers: Record<string, string | string[]> = {};
  if (!checked) return { answers, checked };

  for (const question of taster.questions) {
    if (question.kind === "choice") {
      const value = first(params[question.id]);
      if (value) answers[question.id] = value;
      continue;
    }
    const positions = question.items.map((item) => ({
      id: item.id,
      position: Number(first(params[`${question.id}-${item.id}`])),
    }));
    if (positions.every((entry) => Number.isInteger(entry.position) && entry.position > 0)) {
      answers[question.id] = positions
        .sort((a, b) => a.position - b.position)
        .map((entry) => entry.id);
    }
  }
  return { answers, checked };
}
