import { describe, expect, it } from "vitest";
import {
  applyChatResponse,
  buildChatRequest,
  type ChatState,
} from "./client";

describe("quiz chat client", () => {
  it("building requests", () => {
    // 12 earlier messages; the last 10 are earlier[2]..earlier[11].
    const earlier = Array.from({ length: 12 }, (_, i) => ({
      role: (i % 2 === 0 ? "user" : "assistant") as "user" | "assistant",
      text: `msg ${i}`,
    }));
    const state: ChatState = {
      questionId: "team",
      messages: earlier,
      sending: false,
      notice: null,
    };

    const result = buildChatRequest(state, "  What does build mean?  ");

    expect(result).not.toBeNull();
    expect(result?.body.message).toBe("What does build mean?");
    expect(result?.body.questionId).toBe("team");
    // The body carries the last 10 earlier messages, before the new one.
    expect(result?.body.history).toEqual(earlier.slice(2));
    // The next state appends the trimmed message: 12 + 1 = 13.
    expect(result?.next.messages).toHaveLength(13);
    expect(result?.next.messages[12]).toEqual({
      role: "user",
      text: "What does build mean?",
    });
    expect(result?.next.sending).toBe(true);

    // A blank message is refused.
    expect(buildChatRequest(state, "   ")).toBeNull();

    // A message over 1000 characters is refused.
    expect(buildChatRequest(state, "a".repeat(1001))).toBeNull();

    // A message while already sending is refused.
    expect(buildChatRequest({ ...state, sending: true }, "hi")).toBeNull();
  });

  it("reply, fallback, quota and failure", () => {
    const sending: ChatState = {
      questionId: "team",
      messages: [
        { role: "assistant", text: "What would you like to know?" },
        { role: "user", text: "What does build mean?" },
      ],
      sending: true,
      notice: null,
    };
    const student = { role: "user", text: "What does build mean?" } as const;

    const reply = applyChatResponse(sending, 200, { reply: "Think about…" });
    // The assistant reply is appended after the student's message.
    expect(reply.messages[reply.messages.length - 1]).toEqual({
      role: "assistant",
      text: "Think about…",
    });
    expect(reply.notice).toBeNull();
    expect(reply.sending).toBe(false);
    // The student's message is second to last.
    expect(reply.messages[reply.messages.length - 2]).toEqual(student);

    const fallback = applyChatResponse(sending, 200, {
      reply: "Think about…",
      fallback: true,
    });
    expect(fallback.messages[fallback.messages.length - 1]).toEqual({
      role: "assistant",
      text: "Think about…",
    });
    expect(fallback.notice).toBe("fallback");
    expect(fallback.sending).toBe(false);

    const quota = applyChatResponse(sending, 429, {});
    expect(quota.notice).toBe("quota");
    expect(quota.sending).toBe(false);
    // No reply is appended: the student's message stays last.
    expect(quota.messages[quota.messages.length - 1]).toEqual(student);

    const failure = applyChatResponse(sending, 0, undefined);
    expect(failure.notice).toBe("error");
    expect(failure.sending).toBe(false);
    expect(failure.messages[failure.messages.length - 1]).toEqual(student);
  });
});
