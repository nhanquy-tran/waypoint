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

export function buildQuizChatPrompt(
  input: BuildQuizChatPromptInput,
): BuildQuizChatPromptResult {
  throw new Error("not implemented");
}

export function redactPersonalData(text: string): string {
  throw new Error("not implemented");
}
