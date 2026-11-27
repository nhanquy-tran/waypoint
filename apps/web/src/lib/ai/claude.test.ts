import { describe, expect, it, vi } from "vitest";
import {
  AiUnavailable,
  createAnthropicCaller,
  createModelCaller,
  type ChatMessage,
  type MessagesClient,
} from "./claude";

type Create = MessagesClient["messages"]["create"];

function makeClient(create: Create): MessagesClient {
  return { messages: { create } };
}

function attempt(env: NodeJS.ProcessEnv): unknown {
  try {
    createAnthropicCaller(env);
    return undefined;
  } catch (error) {
    return error;
  }
}

describe("claude adapter", () => {
  it("career map call", async () => {
    const create = vi.fn<Create>().mockResolvedValue({
      content: [
        { type: "text", text: `{"a":` },
        { type: "text", text: "1}" },
      ],
      stop_reason: "end_turn",
    });

    const caller = createModelCaller(makeClient(create));
    const result = await caller.careerMap({ system: "S", user: "U" });

    expect(result).toBe(`{"a":1}`);
    expect(create).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledWith({
      model: "claude-haiku-5-5",
      max_tokens: 4000,
      system: "S",
      messages: [{ role: "user", content: "U" }],
    });
  });

  it("chat call", async () => {
    const create = vi.fn<Create>().mockResolvedValue({
      content: [{ type: "text", text: "Hi" }],
      stop_reason: "end_turn",
    });

    const caller = createModelCaller(makeClient(create));
    const messages: ChatMessage[] = [
      { role: "user", content: "Q1" },
      { role: "assistant", content: "A1" },
    ];

    const result = await caller.chat({ system: "S", messages });

    expect(result).toBe("Hi");
    expect(create).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledWith({
      model: "claude-haiku-5-5",
      max_tokens: 600,
      system: "S",
      messages,
    });
  });

  it("refusal, truncation and empty answers", async () => {
    const cases: {
      content: { type: string; text?: string }[];
      stop_reason: string;
      reason: "refusal" | "truncated" | "empty";
    }[] = [
      {
        content: [{ type: "text", text: "No." }],
        stop_reason: "refusal",
        reason: "refusal",
      },
      {
        content: [{ type: "text", text: "cut off" }],
        stop_reason: "max_tokens",
        reason: "truncated",
      },
      {
        content: [{ type: "text", text: "   \n\t" }],
        stop_reason: "end_turn",
        reason: "empty",
      },
    ];

    for (const c of cases) {
      const create = vi.fn<Create>().mockResolvedValue({
        content: c.content,
        stop_reason: c.stop_reason,
      });
      const caller = createModelCaller(makeClient(create));

      const error = await caller
        .chat({ system: "S", messages: [{ role: "user", content: "U" }] })
        .catch((e: unknown) => e);

      expect(error).toBeInstanceOf(AiUnavailable);
      expect((error as AiUnavailable).reason).toBe(c.reason);
    }
  });

  it("client error and timeout", async () => {
    const failing = vi.fn<Create>().mockRejectedValue(new Error("secret detail"));
    const error = await createModelCaller(makeClient(failing))
      .careerMap({ system: "S", user: "U" })
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(AiUnavailable);
    expect((error as AiUnavailable).reason).toBe("error");
    expect((error as Error).message).not.toContain("secret detail");

    const never = vi
      .fn<Create>()
      .mockImplementation(() => new Promise<never>(() => {}));
    const timeout = await createModelCaller(makeClient(never), {
      timeoutMs: 50,
    })
      .careerMap({ system: "S", user: "U" })
      .catch((e: unknown) => e);

    expect(timeout).toBeInstanceOf(AiUnavailable);
    expect((timeout as AiUnavailable).reason).toBe("timeout");
  });

  it("no key", () => {
    const missing = attempt({ NODE_ENV: "test" });
    expect(missing).toBeInstanceOf(AiUnavailable);
    expect((missing as AiUnavailable).reason).toBe("not_configured");

    const empty = attempt({ NODE_ENV: "test", ANTHROPIC_API_KEY: "" });
    expect(empty).toBeInstanceOf(AiUnavailable);
    expect((empty as AiUnavailable).reason).toBe("not_configured");
  });
});
