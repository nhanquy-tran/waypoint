import { describe, expect, it } from "vitest";
import { compareShapes, studentShape, themeShape } from "./radar";

describe("studentShape", () => {
  it("strengths and interests combined", () => {
    const shape = studentShape({
      strengths: ["analysis", "creativity", "teamwork"],
      interests: ["coding", "maths"],
    });

    // raw: Analytical 1+0.25=1.25, Creative 1, Collaboration 1, Technical 0.25; each / 1.25
    expect(shape).toEqual({
      Analytical: 1, // 1.25 / 1.25
      Creative: 0.8, // 1 / 1.25
      Communication: 0,
      Leadership: 0,
      Technical: 0.2, // 0.25 / 1.25
      Collaboration: 0.8, // 1 / 1.25
    });
  });

  it("nothing known", () => {
    const shape = studentShape({ strengths: ["juggling"], interests: [] });

    // no known id maps to an axis, so the largest value is 0 and nothing divides
    expect(shape).toEqual({
      Analytical: 0,
      Creative: 0,
      Communication: 0,
      Leadership: 0,
      Technical: 0,
      Collaboration: 0,
    });
  });
});

describe("themeShape", () => {
  it("three themes", () => {
    const shape = themeShape([
      ["Analytical", "Technical"],
      ["Technical"],
      ["Creative", "Communication"],
    ]);

    // counts: Technical 2, Analytical 1, Creative 1, Communication 1; each / 2
    expect(shape).toEqual({
      Analytical: 0.5, // 1 / 2
      Creative: 0.5, // 1 / 2
      Communication: 0.5, // 1 / 2
      Leadership: 0,
      Technical: 1, // 2 / 2
      Collaboration: 0,
    });
  });
});

describe("compareShapes", () => {
  it("the widest gaps", () => {
    const student = studentShape({
      strengths: ["analysis", "creativity", "teamwork"],
      interests: ["coding", "maths"],
    });
    const theme = themeShape([
      ["Analytical", "Technical"],
      ["Technical"],
      ["Creative", "Communication"],
    ]);

    const { gaps } = compareShapes(student, theme);

    // positive gaps: Technical 1-0.2=0.8, Communication 0.5-0=0.5; largest first
    expect(gaps).toEqual([
      { axis: "Technical", gap: 0.8 },
      { axis: "Communication", gap: 0.5 },
    ]);
  });

  it("no gap", () => {
    const student = {
      Analytical: 1,
      Creative: 1,
      Communication: 1,
      Leadership: 1,
      Technical: 1,
      Collaboration: 1,
    };
    const theme = themeShape([["Technical"]]);

    // theme never exceeds a student axis that is already 1, so no positive gap
    expect(compareShapes(student, theme).gaps).toEqual([]);
  });
});
