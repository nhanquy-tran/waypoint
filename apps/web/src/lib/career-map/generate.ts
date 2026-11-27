import {
  AXES,
  buildRuleBasedMap,
  parseCareerMap,
  type CareerMap,
  type QuizAnswers,
} from "@waypoint/shared";

export type Deps = {
  consumeMapQuota(): Promise<number>;
  callModel(req: { system: string; user: string }): Promise<string>;
  saveMap(source: "ai" | "rules", map: CareerMap): Promise<void>;
  log(event: string, detail: string): void;
};

const LANGUAGE_NAMES = { en: "English", vi: "Vietnamese" } as const;

function buildSystemPrompt(locale: "en" | "vi"): string {
  return [
    "You are helping a student explore possible career paths.",
    "Reply with JSON only, no other text.",
    "The JSON must match this shape exactly:",
    '{ "summary": string, "themes": [theme, theme, theme] }',
    "Three themes ranked 1, 2 and 3, each with:",
    "- rank: 1, 2 or 3 (each used once)",
    "- id: a kebab-case string",
    "- title, why and summary as short text",
    "- subjects: 1-6 short items",
    "- technicalSkills: 1-8 short items",
    "- softSkills: 1-8 short items",
    `- axes: 1-3 distinct values from ${AXES.join(", ")}`,
    `Write all prose (summary, title, why and skill lists) in ${LANGUAGE_NAMES[locale]}.`,
    "Be exploratory and encouraging. Suggest directions, never a prediction or a verdict about the student.",
  ].join("\n");
}

function buildUserPrompt(answers: QuizAnswers): string {
  const notes = Object.entries(answers.interestNotes)
    .filter(([, note]) => note.trim().length > 0)
    .map(([id, note]) => `${id}: ${note}`);

  return [
    `interests: ${answers.interests.join(", ")}`,
    notes.length > 0 ? `interest notes: ${notes.join("; ")}` : "",
    `strengths: ${answers.strengths.join(", ")}`,
    `team: ${answers.team}`,
    `style: ${answers.style}`,
    `values: ${answers.values.join(", ")}`,
    `goals: ${answers.goals.join(", ")}`,
  ]
    .filter((line) => line.length > 0)
    .join("\n");
}

export function buildCareerMapPrompt(
  answers: QuizAnswers,
  locale: "en" | "vi",
): { system: string; user: string } {
  return {
    system: buildSystemPrompt(locale),
    user: buildUserPrompt(answers),
  };
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

type ParsedModelOutput =
  | { ok: true; value: CareerMap }
  | { ok: false; error: string };

function parseModelOutput(text: string): ParsedModelOutput {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) {
    return { ok: false, error: "no JSON object found in the model output" };
  }

  let json: unknown;
  try {
    json = JSON.parse(text.slice(start, end + 1));
  } catch (error) {
    return { ok: false, error: `invalid JSON: ${errorMessage(error)}` };
  }

  const parsed = parseCareerMap(json);
  return parsed.ok ? parsed : { ok: false, error: parsed.error };
}

async function buildAndSaveRules(
  deps: Deps,
  answers: QuizAnswers,
  locale: "en" | "vi",
): Promise<{ source: "rules"; map: CareerMap }> {
  const map = buildRuleBasedMap(answers, locale);
  await deps.saveMap("rules", map);
  return { source: "rules", map };
}

export async function generateCareerMap(
  deps: Deps,
  answers: QuizAnswers,
  locale: "en" | "vi",
): Promise<{ source: "ai" | "rules"; map: CareerMap }> {
  try {
    await deps.consumeMapQuota();
  } catch (error) {
    deps.log("quota", errorMessage(error));
    return buildAndSaveRules(deps, answers, locale);
  }

  let text: string;
  try {
    text = await deps.callModel(buildCareerMapPrompt(answers, locale));
  } catch (error) {
    deps.log("model_error", errorMessage(error));
    return buildAndSaveRules(deps, answers, locale);
  }

  const parsed = parseModelOutput(text);
  if (!parsed.ok) {
    deps.log("invalid_output", parsed.error);
    return buildAndSaveRules(deps, answers, locale);
  }

  await deps.saveMap("ai", parsed.value);
  return { source: "ai", map: parsed.value };
}
