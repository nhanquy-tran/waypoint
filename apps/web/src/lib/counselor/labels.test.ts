import { describe, expect, it } from "vitest";
import { categoryLabel, interestLabel, themeLabel } from "./labels";

describe("staff labels", () => {
  it("names a known theme in the reader's language", () => {
    expect(themeLabel("stem-engineering", "en")).toBe("Science & Engineering");
    expect(themeLabel("stem-engineering", "vi")).toBe("Khoa học & Kỹ thuật");
  });

  it("turns an unknown theme id into words", () => {
    expect(themeLabel("data-scientist", "en")).toBe("data scientist");
  });

  it("names a quiz interest, and falls back to the id", () => {
    expect(interestLabel("coding", "en")).toBe("Technology & Coding");
    expect(interestLabel("coding", "vi")).toBe("Công nghệ & Lập trình");
    expect(interestLabel("unknown-thing", "en")).toBe("unknown thing");
  });

  it("translates every activity category", () => {
    for (const category of ["arts", "technology", "academic", "service", "leadership", "business", "sports"]) {
      expect(categoryLabel(category, "en")).not.toBe(category);
      expect(categoryLabel(category, "vi")).not.toBe(categoryLabel(category, "en"));
    }
    expect(categoryLabel("tech", "en")).toBe("tech");
  });
});
