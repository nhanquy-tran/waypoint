import type { Question, QuestionId, QuizAnswers } from "@waypoint/shared";
import { QUESTIONS } from "@waypoint/shared";
import { canContinue } from "./steps";

export type Draft = Partial<QuizAnswers>;

const MAX_DRAFT_LENGTH = 4000;
const MAX_NOTE_LENGTH = 200;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isKnown(question: Question, optionId: string): boolean {
  return question.options.some((option) => option.id === optionId);
}

function cleanMulti(question: Question, raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== "string" || !isKnown(question, item)) continue;
    if (!out.includes(item)) out.push(item);
  }
  return out.slice(0, question.max);
}

function cleanSingle(question: Question, raw: unknown): string | undefined {
  if (typeof raw !== "string" || !isKnown(question, raw)) return undefined;
  return raw;
}

function cleanInterestNotes(
  interests: string[],
  raw: unknown,
): Record<string, string> {
  const notes: Record<string, string> = {};
  if (!isRecord(raw)) return notes;
  for (const id of interests) {
    const value = raw[id];
    if (typeof value !== "string") continue;
    const trimmed = value.trim();
    if (trimmed.length === 0 || trimmed.length > MAX_NOTE_LENGTH) continue;
    notes[id] = trimmed;
  }
  return notes;
}

function notesFromStepValues(
  interests: string[],
  notes: Record<string, string>,
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const id of interests) {
    const value = notes[`note-${id}`];
    if (typeof value !== "string") continue;
    const trimmed = value.trim();
    if (trimmed.length === 0 || trimmed.length > MAX_NOTE_LENGTH) continue;
    result[id] = trimmed;
  }
  return result;
}

function cleanDraft(raw: Record<string, unknown>): Draft {
  const draft: Draft = {};

  const interests = cleanMulti(QUESTIONS[0], raw.interests);
  if (interests.length > 0) draft.interests = interests;
  const interestNotes = cleanInterestNotes(interests, raw.interestNotes);
  if (Object.keys(interestNotes).length > 0) draft.interestNotes = interestNotes;

  const strengths = cleanMulti(QUESTIONS[1], raw.strengths);
  if (strengths.length > 0) draft.strengths = strengths;

  const team = cleanSingle(QUESTIONS[2], raw.team);
  if (team !== undefined) draft.team = team;

  const style = cleanSingle(QUESTIONS[3], raw.style);
  if (style !== undefined) draft.style = style;

  const values = cleanMulti(QUESTIONS[4], raw.values);
  if (values.length > 0) draft.values = values;

  const goals = cleanMulti(QUESTIONS[5], raw.goals);
  if (goals.length > 0) draft.goals = goals;

  return draft;
}

function valuesFor(question: Question, draft: Draft): string[] {
  switch (question.id) {
    case "interests":
      return draft.interests ?? [];
    case "strengths":
      return draft.strengths ?? [];
    case "team":
      return draft.team ? [draft.team] : [];
    case "style":
      return draft.style ? [draft.style] : [];
    case "values":
      return draft.values ?? [];
    case "goals":
      return draft.goals ?? [];
  }
}

export function encodeDraft(draft: Draft): string {
  return Buffer.from(JSON.stringify(draft), "utf8").toString("base64url");
}

export function decodeDraft(value: unknown): Draft {
  if (typeof value === "string") {
    if (value.length > MAX_DRAFT_LENGTH) return {};
    let parsed: unknown;
    try {
      parsed = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    } catch {
      return {};
    }
    if (!isRecord(parsed)) return {};
    return cleanDraft(parsed);
  }
  if (isRecord(value)) return cleanDraft(value);
  return {};
}

export function applyStep(
  draft: Draft,
  questionId: QuestionId,
  values: string[],
  notes: Record<string, string>,
): Draft {
  const next: Draft = { ...draft };
  const question = QUESTIONS.find((candidate) => candidate.id === questionId);
  if (!question) return next;

  const cleaned = cleanMulti(question, values);
  switch (questionId) {
    case "interests":
      next.interests = cleaned;
      next.interestNotes = notesFromStepValues(cleaned, notes);
      break;
    case "strengths":
      next.strengths = cleaned;
      break;
    case "team":
      next.team = cleaned[0];
      break;
    case "style":
      next.style = cleaned[0];
      break;
    case "values":
      next.values = cleaned;
      break;
    case "goals":
      next.goals = cleaned;
      break;
  }
  return next;
}

export function nextStepFrom(
  step: number,
  go: "next" | "back",
  draft: Draft,
): number | "review" {
  if (go === "back") return Math.max(step - 1, 0);

  const question = QUESTIONS[step];
  if (!question) return step;
  if (!canContinue(question, valuesFor(question, draft))) return step;
  return step + 1 >= QUESTIONS.length ? "review" : step + 1;
}

export function showSavedReview(params: Record<string, string | string[] | undefined>): boolean {
  return params.step === undefined;
}
