import { describe, expect, it } from "vitest";
import { TASTERS } from "@waypoint/shared";
import { tasterAnswersFromParams } from "./answers";

const coding = TASTERS.find((taster) => taster.id === "coding")!;

describe("tasterAnswersFromParams", () => {
  it("is not checked until the form is submitted", () => {
    expect(tasterAnswersFromParams(coding, {})).toEqual({ answers: {}, checked: false });
  });

  it("reads choices and turns order positions into the item order", () => {
    const params: Record<string, string> = { check: "1" };
    const expected: Record<string, string | string[]> = {};
    for (const question of coding.questions) {
      if (question.kind === "choice") {
        params[question.id] = question.answer;
        expected[question.id] = question.answer;
      } else {
        question.answer.forEach((itemId, index) => {
          params[`${question.id}-${itemId}`] = String(index + 1);
        });
        expected[question.id] = question.answer;
      }
    }
    expect(tasterAnswersFromParams(coding, params)).toEqual({ answers: expected, checked: true });
  });

  it("leaves an order question unanswered when a position is missing", () => {
    const order = coding.questions.find((question) => question.kind === "order")!;
    const result = tasterAnswersFromParams(coding, { check: "1", [`${order.id}-x`]: "1" });
    expect(result.answers[order.id]).toBeUndefined();
  });
});
