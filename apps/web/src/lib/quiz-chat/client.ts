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

export function buildChatRequest(
  _state: ChatState,
  _message: string,
): ChatRequest | null {
  throw new Error("not implemented");
}

export function applyChatResponse(
  _state: ChatState,
  _status: number,
  _body: unknown,
): ChatState {
  throw new Error("not implemented");
}
