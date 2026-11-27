import Anthropic from "@anthropic-ai/sdk";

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

const MODEL = "claude-haiku-5-5";

type CreateParams = {
  max_tokens: number;
  system: string;
  messages: ChatMessage[];
};

function joinText(content: { type: string; text?: string }[]): string {
  return content.map((block) => block.text ?? "").join("");
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new AiUnavailable("timeout"));
    }, timeoutMs);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

export function createModelCaller(
  client: MessagesClient,
  options: { timeoutMs?: number } = {},
): ModelCaller {
  const timeoutMs = options.timeoutMs ?? 20000;

  async function call(params: CreateParams): Promise<string> {
    let response: Awaited<ReturnType<MessagesClient["messages"]["create"]>>;
    try {
      response = await withTimeout(
        client.messages.create({
          model: MODEL,
          max_tokens: params.max_tokens,
          system: params.system,
          messages: params.messages,
        }),
        timeoutMs,
      );
    } catch (error) {
      if (error instanceof AiUnavailable) throw error;
      throw new AiUnavailable("error");
    }

    if (response.stop_reason === "refusal") {
      throw new AiUnavailable("refusal");
    }
    if (response.stop_reason === "max_tokens") {
      throw new AiUnavailable("truncated");
    }

    const text = joinText(response.content);
    if (text.trim().length === 0) {
      throw new AiUnavailable("empty");
    }
    return text;
  }

  return {
    async careerMap({ system, user }): Promise<string> {
      return call({
        max_tokens: 4000,
        system,
        messages: [{ role: "user", content: user }],
      });
    },
    async chat({ system, messages }): Promise<string> {
      return call({ max_tokens: 600, system, messages });
    },
  };
}

export function createAnthropicCaller(
  env: NodeJS.ProcessEnv = process.env,
): ModelCaller {
  const apiKey = env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new AiUnavailable("not_configured");
  }
  return createModelCaller(new Anthropic({ apiKey }));
}
