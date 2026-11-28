import { validateProfile, type QuizAnswers } from "@waypoint/shared";
import { createAnthropicCaller } from "../ai/claude";
import { generateCareerMap, type Deps } from "../career-map/generate";
import { submitQuiz } from "../quiz/submit";
import { activityAction } from "../activities/view";
import type { SaveLinkupProfile, StudentRepo } from "../data/student-repo";

// Form-data server actions behind the student pages. Every action takes the
// repository plus the submitted FormData and the student's locale, and returns a
// typed result; it never throws. Repository failures become `ok: false` with the
// repository's error code; invalid input never reaches the repository.

export type ActionResult =
  | { ok: true; redirect?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

type Locale = "en" | "vi";

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function parseList(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function toFieldErrors(errors: object): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(errors)) {
    if (typeof value === "string") out[key] = value;
  }
  return out;
}

function duplicateError(): Error {
  return Object.assign(new Error("duplicate"), { code: "23505" });
}

export async function saveSettingsAction(
  repo: StudentRepo,
  formData: FormData,
  locale: Locale,
): Promise<ActionResult> {
  void locale;
  const validated = validateProfile({
    displayName: readField(formData, "displayName"),
    campus: readField(formData, "campus"),
    grade: readField(formData, "grade"),
    language: readField(formData, "language"),
  });
  if (!validated.ok) {
    return { ok: false, error: "invalid", fieldErrors: toFieldErrors(validated.errors) };
  }
  const result = await repo.updateProfile({
    display_name: validated.value.displayName,
    campus: validated.value.campus,
    grade: validated.value.grade,
    language: validated.value.language,
  });
  if (!result.ok) return { ok: false, error: result.error };
  return { ok: true };
}

export async function deleteAccountAction(
  repo: StudentRepo,
  formData: FormData,
  locale: Locale,
): Promise<ActionResult> {
  void locale;
  const confirmation = readField(formData, "confirmation");
  if (confirmation !== "DELETE") return { ok: false, error: "confirm" };
  const result = await repo.deleteAccount(confirmation);
  if (!result.ok) return { ok: false, error: result.error };
  return { ok: true, redirect: "/" };
}

export async function submitQuizAction(
  repo: StudentRepo,
  formData: FormData,
  locale: Locale,
): Promise<ActionResult> {
  const raw = readField(formData, "answers");
  let answers: unknown;
  try {
    answers = JSON.parse(raw);
  } catch {
    return { ok: false, error: "invalid" };
  }

  const result = await submitQuiz(
    {
      saveAnswers: async (value) => {
        const saved = await repo.saveQuizAnswers(value);
        if (!saved.ok) throw new Error(saved.error);
      },
      generate: (value, lang) => generateCareerMap(mapDeps(repo), value, lang),
    },
    answers,
    locale,
  );

  if (!result.ok) {
    if ("errors" in result) {
      return { ok: false, error: "invalid", fieldErrors: toFieldErrors(result.errors) };
    }
    return { ok: false, error: result.error };
  }
  return { ok: true, redirect: "/career-map" };
}

export async function activityFormAction(
  repo: StudentRepo,
  formData: FormData,
  locale: Locale,
): Promise<ActionResult> {
  void locale;
  const status = readField(formData, "status");
  const result = await activityAction(
    {
      save: async (id) => {
        const saved = await repo.saveActivity(id);
        if (!saved.ok) throw saved.error === "duplicate" ? duplicateError() : new Error(saved.error);
      },
      setStatus: async (id, nextStatus) => {
        const updated = await repo.setActivityStatus(id, nextStatus);
        if (!updated.ok) throw new Error(updated.error);
      },
      remove: async (id) => {
        const removed = await repo.removeActivity(id);
        if (!removed.ok) throw new Error(removed.error);
      },
    },
    { kind: readField(formData, "kind"), id: readField(formData, "id"), status: status || undefined },
  );
  if (!result.ok) return { ok: false, error: result.error };
  return { ok: true };
}

export async function reflectionAction(
  repo: StudentRepo,
  formData: FormData,
  locale: Locale,
): Promise<ActionResult> {
  void locale;
  const body = readField(formData, "body").trim();
  if (body.length < 1 || body.length > 2000) return { ok: false, error: "invalid" };
  const activityId = readField(formData, "activityId").trim();
  const result = await repo.addReflection(body, activityId.length > 0 ? activityId : undefined);
  if (!result.ok) return { ok: false, error: result.error };
  return { ok: true };
}

export async function introAction(
  repo: StudentRepo,
  formData: FormData,
  locale: Locale,
): Promise<ActionResult> {
  void locale;
  const recipient = readField(formData, "recipient").trim();
  const topic = readField(formData, "topic").trim();
  const message = readField(formData, "message").trim();
  if (recipient.length === 0 || topic.length < 1 || topic.length > 80 || message.length > 300) {
    return { ok: false, error: "invalid" };
  }
  const result = await repo.sendIntro(recipient, topic, message);
  if (!result.ok) return { ok: false, error: result.error };
  return { ok: true };
}

export async function answerIntroAction(
  repo: StudentRepo,
  formData: FormData,
  locale: Locale,
): Promise<ActionResult> {
  void locale;
  const id = readField(formData, "id").trim();
  const accept = readField(formData, "accept").trim();
  if (id.length === 0 || (accept !== "true" && accept !== "false")) {
    return { ok: false, error: "invalid" };
  }
  const result = await repo.answerIntro(id, accept === "true");
  if (!result.ok) return { ok: false, error: result.error };
  return { ok: true };
}

export async function linkupProfileAction(
  repo: StudentRepo & SaveLinkupProfile,
  formData: FormData,
  locale: Locale,
): Promise<ActionResult> {
  void locale;
  const lookingFor = readField(formData, "lookingFor").trim();
  const project = readField(formData, "project").trim();
  const interests = parseList(readField(formData, "interests"));
  const strengths = parseList(readField(formData, "strengths"));
  if (
    lookingFor.length > 200 ||
    project.length > 500 ||
    interests.length > 8 ||
    strengths.length > 8
  ) {
    return { ok: false, error: "invalid" };
  }
  const visible = formData.get("visible") === "on";
  const result = await repo.saveLinkupProfile({ lookingFor, project, interests, strengths, visible });
  if (!result.ok) return { ok: false, error: result.error };
  return { ok: true };
}

function mapDeps(repo: StudentRepo): Deps {
  return {
    consumeMapQuota: async () => {
      const quota = await repo.consumeQuota("map");
      if (!quota.ok) throw new Error(quota.error);
      return quota.value;
    },
    callModel: (req) => createAnthropicCaller().careerMap(req),
    saveMap: async (source, map) => {
      const saved = await repo.saveMap(source, map);
      if (!saved.ok) throw new Error(saved.error);
    },
    log: () => undefined,
  };
}

// Regenerating must never replace a map with the rule-based fallback (#161 review): when the generation flow
// would save "rules" (quota used up, model down, bad output), it stops with the reason instead.
export class RegenerateFallback extends Error {
  constructor(readonly reason: string) {
    super(reason);
  }
}

export function regenerateMapDeps(repo: StudentRepo): {
  generate(answers: QuizAnswers, locale: Locale): Promise<unknown>;
} {
  return {
    generate: (answers, locale) => {
      const base = mapDeps(repo);
      let reason = "error";
      return generateCareerMap(
        {
          ...base,
          log: (event, detail) => {
            reason = event;
            base.log(event, detail);
          },
          saveMap: async (source, map) => {
            if (source === "rules") throw new RegenerateFallback(reason);
            await base.saveMap(source, map);
          },
        },
        answers,
        locale,
      );
    },
  };
}

export async function regenerateMapAction(
  repo: StudentRepo,
  locale: Locale,
  deps: { generate(answers: QuizAnswers, locale: Locale): Promise<unknown> },
): Promise<ActionResult> {
  const saved = await repo.quizAnswers();
  if (!saved.ok) return { ok: false, error: "unavailable" };
  if (saved.value === null) return { ok: false, error: "no_answers" };
  try {
    await deps.generate(saved.value, locale);
  } catch (error) {
    if (error instanceof RegenerateFallback) {
      return { ok: false, error: error.reason === "quota" ? "quota" : "ai_unavailable" };
    }
    return { ok: false, error: "map_failed" };
  }
  return { ok: true, redirect: "/career-map" };
}
