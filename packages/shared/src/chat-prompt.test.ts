import { describe, expect, it } from "vitest";
import {
  buildQuizChatPrompt,
  redactPersonalData,
  type ChatHistoryEntry,
} from "./chat-prompt";

describe("quiz chat prompt", () => {
  it("Vietnamese question context", () => {
    const result = buildQuizChatPrompt({
      questionId: "team",
      locale: "vi",
      history: [],
      message: "What does this mean?",
    });

    expect(result.system).toContain("Bạn thích làm việc nhóm theo cách nào?");
    expect(result.system).toContain("Lập kế hoạch");
    expect(result.system).toContain("Nảy ra ý tưởng");
    expect(result.system).toContain("Hỗ trợ người khác");
    expect(result.system).toContain("Xây dựng mọi thứ");
    expect(result.system).toContain("Kiểm tra chi tiết");
    expect(result.system).toContain("120");
    expect(result.system).toContain("Vietnamese");

    expect(result.messages).toEqual([
      { role: "user", content: "What does this mean?" },
    ]);
  });

  it("long history", () => {
    const long = "a".repeat(1500);
    const history: ChatHistoryEntry[] = [
      { role: "user", text: "h0" },
      { role: "assistant", text: "h1" },
      { role: "user", text: "   " },
      { role: "assistant", text: "h3" },
      { role: "user", text: "h4" },
      { role: "assistant", text: long },
      { role: "user", text: "h6" },
      { role: "assistant", text: "h7" },
      { role: "user", text: "h8" },
      { role: "assistant", text: "h9" },
      { role: "user", text: "h10" },
      { role: "assistant", text: "h11" },
      { role: "user", text: "h12" },
      { role: "assistant", text: "h13" },
    ];

    const result = buildQuizChatPrompt({
      questionId: "team",
      locale: "en",
      history,
      message: "Follow-up",
    });

    expect(result.messages).toHaveLength(11);
    expect(result.messages[0]).toEqual({ role: "user", content: "h4" });
    expect(result.messages[1].content).toBe("a".repeat(1000));
    expect(result.messages[10]).toEqual({ role: "user", content: "Follow-up" });
  });

  it("email and phone number", () => {
    const result = buildQuizChatPrompt({
      questionId: "team",
      locale: "en",
      history: [],
      message: "mail me at minh@school.edu.vn or call 090 123 4567, I am in grade 10",
    });

    expect(result.messages).toEqual([
      {
        role: "user",
        content: "mail me at [removed] or call [removed], I am in grade 10",
      },
    ]);

    expect(redactPersonalData("call 090 123 4567 now")).toBe("call [removed] now");
    expect(redactPersonalData("code 123456789 ok")).toBe("code [removed] ok");
    expect(redactPersonalData("code 12345678 ok")).toBe("code 12345678 ok");
    expect(redactPersonalData("ring 090.123-4567")).toBe("ring [removed]");
  });

  it("unknown question", () => {
    expect(() =>
      buildQuizChatPrompt({
        questionId: "favourite-food",
        locale: "en",
        history: [],
        message: "hi",
      }),
    ).toThrow(RangeError);
  });
});
