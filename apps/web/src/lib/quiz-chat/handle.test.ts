import { describe, expect, it, vi } from "vitest";
import { handleQuizChat, type Deps } from "./handle";

function makeDeps(overrides: Partial<Deps> = {}): Deps {
  return {
    userId: vi.fn().mockResolvedValue("u1"),
    consumeChatQuota: vi.fn().mockResolvedValue(30),
    chat: vi.fn().mockResolvedValue(""),
    ...overrides,
  };
}

const validBody = { questionId: "team", message: "What does this mean?" };

describe("handleQuizChat", () => {
  it("reply", async () => {
    const deps = makeDeps({
      consumeChatQuota: vi.fn().mockResolvedValue(12),
      chat: vi.fn().mockResolvedValue("Think about what you enjoy"),
    });

    const result = await handleQuizChat(deps, validBody, "en");

    expect(result).toEqual({
      status: 200,
      body: { reply: "Think about what you enjoy", remaining: 12 },
    });
    expect(deps.consumeChatQuota).toHaveBeenCalledTimes(1);
    expect(deps.chat).toHaveBeenCalledTimes(1);
    const req = vi.mocked(deps.chat).mock.calls[0][0];
    // The system prompt names the team question label in English.
    expect(req.system).toContain("How do you like to work in a team?");
  });

  it("unauthorized and invalid", async () => {
    const deps = makeDeps();

    const noUser = await handleQuizChat(
      { ...deps, userId: vi.fn().mockResolvedValue(null) },
      validBody,
      "en",
    );
    expect(noUser).toEqual({ status: 401, body: { error: "unauthorized" } });

    const unknownQuestion = await handleQuizChat(
      deps,
      { questionId: "favourite-food", message: "hi" },
      "en",
    );
    expect(unknownQuestion).toEqual({
      status: 400,
      body: { error: "invalid_request" },
    });

    const emptyMessage = await handleQuizChat(
      deps,
      { questionId: "team", message: "" },
      "en",
    );
    expect(emptyMessage).toEqual({
      status: 400,
      body: { error: "invalid_request" },
    });

    const history = Array.from({ length: 21 }, (_, i) => ({
      role: "user" as const,
      text: `entry ${i}`,
    }));
    const tooLongHistory = await handleQuizChat(
      deps,
      { questionId: "team", message: "hi", history },
      "en",
    );
    expect(tooLongHistory).toEqual({
      status: 400,
      body: { error: "invalid_request" },
    });

    expect(deps.consumeChatQuota).not.toHaveBeenCalled();
    expect(deps.chat).not.toHaveBeenCalled();
  });

  it("over the limit and quota store down", async () => {
    const overLimit = makeDeps({
      consumeChatQuota: vi
        .fn()
        .mockRejectedValue(new Error("ai_quota_exceeded")),
    });
    const storeDown = makeDeps({
      consumeChatQuota: vi.fn().mockRejectedValue(new Error("connection refused")),
    });

    const overLimitResult = await handleQuizChat(overLimit, validBody, "en");
    expect(overLimitResult).toEqual({
      status: 429,
      body: { error: "quota_exceeded" },
    });

    const storeDownResult = await handleQuizChat(storeDown, validBody, "en");
    expect(storeDownResult).toEqual({
      status: 503,
      body: { error: "unavailable" },
    });

    expect(overLimit.chat).not.toHaveBeenCalled();
    expect(storeDown.chat).not.toHaveBeenCalled();
  });

  it("model unavailable in Vietnamese", async () => {
    const viResult = await handleQuizChat(
      makeDeps({ chat: vi.fn().mockRejectedValue(new Error("model down")) }),
      validBody,
      "vi",
    );
    expect(viResult.status).toBe(200);
    const viBody = viResult.body as { reply: string; fallback: boolean };
    expect(viBody.fallback).toBe(true);
    expect(viBody.reply.length).toBeGreaterThan(0);

    const enResult = await handleQuizChat(
      makeDeps({ chat: vi.fn().mockRejectedValue(new Error("model down")) }),
      validBody,
      "en",
    );
    expect(enResult.status).toBe(200);
    const enBody = enResult.body as { reply: string; fallback: boolean };
    expect(enBody.fallback).toBe(true);
    expect(enBody.reply.length).toBeGreaterThan(0);
    expect(viBody.reply).not.toEqual(enBody.reply);
  });
});
