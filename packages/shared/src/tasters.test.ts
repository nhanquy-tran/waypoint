import { describe, expect, it } from "vitest";
import { QUESTIONS } from "./quiz";
import { TASTERS, checkTaster } from "./tasters";

const interestOptions = QUESTIONS.find(
  (question) => question.id === "interests",
)!.options;

describe("TASTERS", () => {
  it("catalogue shape", () => {
    // ids must be the 12 quiz interest ids in quiz order
    expect(TASTERS.map((taster) => taster.id)).toEqual(
      interestOptions.map((option) => option.id),
    );

    for (const taster of TASTERS) {
      expect(taster.minutes).toBe(5);
      expect(taster.questions).toHaveLength(3);
      // every taster has at least one choice question
      expect(taster.questions.some((question) => question.kind === "choice")).toBe(
        true,
      );
      expect(taster.title.en).not.toBe("");
      expect(taster.title.vi).not.toBe("");
      expect(taster.tryAtHome.en).not.toBe("");
      expect(taster.tryAtHome.vi).not.toBe("");
      // English read length is 400–1200 characters; both languages non-empty
      expect(taster.read.en.length).toBeGreaterThanOrEqual(400);
      expect(taster.read.en.length).toBeLessThanOrEqual(1200);
      expect(taster.read.vi).not.toBe("");

      for (const question of taster.questions) {
        expect(question.prompt.en).not.toBe("");
        expect(question.prompt.vi).not.toBe("");
        if (question.kind === "choice") {
          expect(question.options.length).toBeGreaterThanOrEqual(3);
          expect(question.options.length).toBeLessThanOrEqual(4);
          // every choice answer is one of its options
          expect(question.options.map((option) => option.id)).toContain(
            question.answer,
          );
          for (const option of question.options) {
            expect(option.label.en).not.toBe("");
            expect(option.label.vi).not.toBe("");
          }
        } else {
          expect(question.items.length).toBeGreaterThanOrEqual(3);
          expect(question.items.length).toBeLessThanOrEqual(5);
          // every order answer is a permutation of its items
          expect([...question.answer].sort()).toEqual(
            question.items.map((item) => item.id).sort(),
          );
          expect(new Set(question.answer).size).toBe(question.answer.length);
          for (const item of question.items) {
            expect(item.label.en).not.toBe("");
            expect(item.label.vi).not.toBe("");
          }
        }
      }
    }

    // at least three tasters have an order question
    const tastersWithOrder = TASTERS.filter((taster) =>
      taster.questions.some((question) => question.kind === "order"),
    );
    expect(tastersWithOrder.length).toBeGreaterThanOrEqual(3);
  });
});

describe("checkTaster", () => {
  it("all correct", () => {
    const coding = TASTERS.find((taster) => taster.id === "coding")!;
    const answers: Record<string, string | string[]> = {};
    for (const question of coding.questions) {
      answers[question.id] = question.answer;
    }

    const result = checkTaster("coding", answers);

    // score 3 of 3, every result correct, in question order
    expect(result.total).toBe(3);
    expect(result.score).toBe(3);
    expect(result.results).toEqual(
      coding.questions.map((question) => ({
        id: question.id,
        correct: true,
      })),
    );
  });

  it("wrong order, missing and wrong shape", () => {
    const taster = TASTERS.find((taster) =>
      taster.questions.some((question) => question.kind === "order"),
    )!;
    const orderIndex = taster.questions.findIndex(
      (question) => question.kind === "order",
    );
    const choiceIndex = taster.questions.findIndex(
      (question) => question.kind === "choice",
    );
    // a third question that is neither the order nor the choice question
    const missingIndex = taster.questions.findIndex(
      (_, index) => index !== orderIndex && index !== choiceIndex,
    );

    const answers: Record<string, string | string[]> = {};
    const orderQuestion = taster.questions[orderIndex];
    if (orderQuestion.kind === "order") {
      // the order answer reversed
      answers[orderQuestion.id] = [...orderQuestion.answer].reverse();
    }
    const choiceQuestion = taster.questions[choiceIndex];
    if (choiceQuestion.kind === "choice") {
      // a choice question answered with an array (wrong shape)
      answers[choiceQuestion.id] = [choiceQuestion.answer];
    }
    // the question at missingIndex is left missing

    const result = checkTaster(taster.id, answers);

    // score 0 and all three results incorrect
    expect(result.total).toBe(3);
    expect(result.score).toBe(0);
    expect(result.results).toHaveLength(3);
    expect(result.results.every((entry) => entry.correct === false)).toBe(true);
  });

  it("unknown taster", () => {
    expect(() => checkTaster("cooking", {})).toThrow(RangeError);
  });
});
