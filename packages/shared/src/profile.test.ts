import { describe, expect, it } from "vitest";
import { validateProfile } from "./profile";

describe("validateProfile", () => {
  it("valid input with a numeric string grade", () => {
    const result = validateProfile({
      displayName: "  Minh  ",
      campus: "Times City",
      grade: "10",
      language: "vi",
    });

    expect(result).toEqual({
      ok: true,
      value: { displayName: "Minh", campus: "Times City", grade: 10, language: "vi" },
    });
  });

  it("every field invalid", () => {
    const result = validateProfile({
      displayName: "   ",
      campus: "Hanoi",
      grade: 13,
      language: "fr",
    });

    if (result.ok) throw new Error("expected validation to fail");
    expect(result.errors).toEqual({
      displayName: "required",
      campus: "invalid",
      grade: "invalid",
      language: "invalid",
    });
  });

  it("long name, fractional grade and missing campus", () => {
    const result = validateProfile({
      displayName: "a".repeat(81), // 81 characters: one over the 80-character limit
      grade: 9.5,
      language: "en",
    });

    if (result.ok) throw new Error("expected validation to fail");
    expect(result.errors).toEqual({
      displayName: "too_long",
      grade: "invalid",
      campus: "required",
    });
    expect(result.errors.language).toBeUndefined();
  });

  it("input that is not an object", () => {
    const result = validateProfile(null);

    if (result.ok) throw new Error("expected validation to fail");
    expect(result.errors).toEqual({
      displayName: "required",
      campus: "required",
      grade: "required",
      language: "required",
    });
  });
});
