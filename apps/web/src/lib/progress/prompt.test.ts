import { describe, expect, it } from "vitest";
import { dailyPrompt } from "./prompt";

describe("dailyPrompt", () => {
  it("local day boundary", () => {
    // Vietnam is UTC+7: 16:59Z and 01:00Z are both 2026-11-27 there,
    // while 17:01Z is 00:01 on 2026-11-28.
    const beforeMidnight = new Date("2026-11-27T16:59:00Z");
    const afterMidnight = new Date("2026-11-27T17:01:00Z");
    const sameDay = new Date("2026-11-27T01:00:00Z");

    const first = dailyPrompt(beforeMidnight, "en");
    const second = dailyPrompt(afterMidnight, "en");
    const third = dailyPrompt(sameDay, "en");

    // Same local day gives the same prompt; the next local day differs.
    expect(first).toBe(third);
    expect(second).not.toBe(first);

    // Every prompt is a non-empty string.
    expect(first).not.toBe("");
    expect(second).not.toBe("");
    expect(third).not.toBe("");
  });
});
