export type ChatMessage = { role: "user" | "assistant"; text: string };
export type ChatNotice = null | "quota" | "error" | "fallback";

export type ChatState = {
  questionId: string;
  messages: ChatMessage[];
  sending: boolean;
  notice: ChatNotice;
};

export type ChatRequest = {
  next: ChatState;
  body: {
    questionId: string;
    message: string;
    history: ChatMessage[];
  };
};

const MAX_MESSAGE_LENGTH = 1000;
const HISTORY_LENGTH = 10;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function replyOf(body: unknown): string | null {
  if (!isRecord(body)) return null;
  return typeof body.reply === "string" ? body.reply : null;
}

function isFallback(body: unknown): boolean {
  return isRecord(body) && body.fallback === true;
}

export function buildChatRequest(
  state: ChatState,
  message: string,
): ChatRequest | null {
  const trimmed = message.trim();
  if (state.sending || trimmed.length < 1 || trimmed.length > MAX_MESSAGE_LENGTH) {
    return null;
  }

  return {
    next: {
      ...state,
      messages: [...state.messages, { role: "user", text: trimmed }],
      sending: true,
      notice: null,
    },
    body: {
      questionId: state.questionId,
      message: trimmed,
      history: state.messages.slice(-HISTORY_LENGTH),
    },
  };
}

export function applyChatResponse(
  state: ChatState,
  status: number,
  body: unknown,
): ChatState {
  const reply = replyOf(body);

  if (status === 200 && reply !== null) {
    return {
      ...state,
      sending: false,
      notice: isFallback(body) ? "fallback" : null,
      messages: [...state.messages, { role: "assistant", text: reply }],
    };
  }

  return {
    ...state,
    sending: false,
    notice: status === 429 ? "quota" : "error",
  };
}
