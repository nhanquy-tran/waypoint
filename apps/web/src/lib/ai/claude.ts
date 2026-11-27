export type AiUnavailableReason =
  | "not_configured"
  | "timeout"
  | "refusal"
  | "truncated"
  | "empty"
  | "error";

export class AiUnavailable extends Error {
  readonly reason: AiUnavailableReason;

  constructor(reason: AiUnavailableReason) {
    super(reason);
    this.name = "AiUnavailable";
    this.reason = reason;
  }
}

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type MessagesClient = {
  messages: {
    create(params: {
      model: string;
      max_tokens: number;
      system: string;
      messages: ChatMessage[];
    }): Promise<{
      content: { type: string; text?: string }[];
      stop_reason: string | null;
    }>;
  };
};

export type ModelCaller = {
  careerMap(input: { system: string; user: string }): Promise<string>;
  chat(input: { system: string; messages: ChatMessage[] }): Promise<string>;
};

export function createModelCaller(
  _client: MessagesClient,
  _options: { timeoutMs?: number } = {},
): ModelCaller {
  return {
    careerMap: async () => {
      throw new Error("not implemented");
    },
    chat: async () => {
      throw new Error("not implemented");
    },
  };
}

export function createAnthropicCaller(
  _env: NodeJS.ProcessEnv = process.env,
): ModelCaller {
  return createModelCaller({
    messages: {
      create: async () => ({ content: [], stop_reason: null }),
    },
  });
}
