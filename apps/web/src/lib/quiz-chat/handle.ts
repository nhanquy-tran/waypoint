import { buildQuizChatPrompt, QUESTIONS, t } from "@waypoint/shared";

export type Deps = {
  userId(): Promise<string | null>;
  consumeChatQuota(): Promise<number>;
  chat(req: {
    system: string;
    messages: { role: "user" | "assistant"; content: string }[];
  }): Promise<string>;
};

type ChatHistoryEntry = { role: "user" | "assistant"; text: string };

type QuizChatBody = {
  questionId: string;
  message: string;
  history?: ChatHistoryEntry[];
};

const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_ENTRIES = 20;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isChatRole(value: unknown): value is "user" | "assistant" {
  return value === "user" || value === "assistant";
}

function parseBody(body: unknown): QuizChatBody | null {
  if (!isRecord(body)) return null;

  const { questionId, message, history } = body;
  if (typeof questionId !== "string") return null;
  if (!QUESTIONS.some((question) => question.id === questionId)) return null;
  if (typeof message !== "string") return null;

  const trimmed = message.trim();
  if (trimmed.length < 1 || trimmed.length > MAX_MESSAGE_LENGTH) return null;

  if (history !== undefined) {
    if (!Array.isArray(history)) return null;
    if (history.length > MAX_HISTORY_ENTRIES) return null;
    for (const entry of history) {
      if (!isRecord(entry)) return null;
      if (!isChatRole(entry.role)) return null;
      if (typeof entry.text !== "string") return null;
    }
  }

  return {
    questionId,
    message: trimmed,
    history: history as ChatHistoryEntry[] | undefined,
  };
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export async function handleQuizChat(
  deps: Deps,
  body: unknown,
  locale: string,
): Promise<{ status: number; body: object }> {
  const userId = await deps.userId();
  if (userId === null) {
    return { status: 401, body: { error: "unauthorized" } };
  }

  const parsed = parseBody(body);
  if (parsed === null) {
    return { status: 400, body: { error: "invalid_request" } };
  }

  let remaining: number;
  try {
    remaining = await deps.consumeChatQuota();
  } catch (error) {
    if (errorMessage(error).includes("ai_quota_exceeded")) {
      return { status: 429, body: { error: "quota_exceeded" } };
    }
    return { status: 503, body: { error: "unavailable" } };
  }

  const prompt = buildQuizChatPrompt({
    questionId: parsed.questionId,
    locale,
    history: parsed.history ?? [],
    message: parsed.message,
  });

  let reply: string;
  try {
    reply = await deps.chat({ system: prompt.system, messages: prompt.messages });
  } catch {
    return {
      status: 200,
      body: { reply: t(locale, "quizChat.fallback"), fallback: true },
    };
  }

  return { status: 200, body: { reply, remaining } };
}
