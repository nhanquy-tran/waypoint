import { QUESTIONS, type Question } from "./quiz";

export type ChatRole = "user" | "assistant";

export interface ChatHistoryEntry {
  role: ChatRole;
  text: string;
}

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface BuildQuizChatPromptInput {
  questionId: string;
  locale: string;
  history: ChatHistoryEntry[];
  message: string;
}

export interface BuildQuizChatPromptResult {
  system: string;
  messages: ChatMessage[];
}

const MAX_HISTORY = 10;
const MAX_CONTENT_LENGTH = 1000;
const MAX_WORDS = 120;

const EMAIL_PATTERN = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_PATTERN = /\d(?:[\s.\-]*\d){8,}/g;

const LANGUAGE_NAMES = {
  en: "English",
  vi: "Vietnamese",
} as const;

type Locale = keyof typeof LANGUAGE_NAMES;

function normalizeLocale(locale: string): Locale {
  return locale === "vi" ? "vi" : "en";
}

export function redactPersonalData(text: string): string {
  return text
    .replace(EMAIL_PATTERN, "[removed]")
    .replace(PHONE_PATTERN, "[removed]");
}

function prepareContent(text: string): string {
  return redactPersonalData(text.trim()).slice(0, MAX_CONTENT_LENGTH);
}

function buildSystemPrompt(question: Question, locale: Locale): string {
  const options = question.options
    .map((option) => `- ${option.label[locale]}`)
    .join("\n");

  return [
    "You are helping a student understand a quiz question and their own thinking.",
    "",
    `Question: ${question.label[locale]}`,
    "Options:",
    options,
    "",
    "Rules:",
    "- Help the student understand the question and themselves.",
    `- Answer in ${LANGUAGE_NAMES[locale]}.`,
    `- Use at most ${MAX_WORDS} words.`,
    "- Do not pick answers for the student.",
    "- Do not ask for or repeat personal details.",
  ].join("\n");
}

export function buildQuizChatPrompt(
  input: BuildQuizChatPromptInput,
): BuildQuizChatPromptResult {
  const question = QUESTIONS.find((candidate) => candidate.id === input.questionId);
  if (!question) {
    throw new RangeError(`Unknown question id: ${input.questionId}`);
  }

  const locale = normalizeLocale(input.locale);
  const historyMessages: ChatMessage[] = input.history
    .filter((entry) => entry.text.trim().length > 0)
    .slice(-MAX_HISTORY)
    .map((entry) => ({ role: entry.role, content: prepareContent(entry.text) }));

  return {
    system: buildSystemPrompt(question, locale),
    messages: [
      ...historyMessages,
      { role: "user", content: prepareContent(input.message) },
    ],
  };
}
