import { describe, expect, it } from "vitest";
import { wrapLabel } from "./wrap-label";

describe("wrapLabel", () => {
  it("keeps short labels on one line", () => {
    expect(wrapLabel("Python", 14)).toEqual(["Python"]);
  });

  it("breaks long labels between words", () => {
    expect(wrapLabel("Plugin frameworks such as JUCE", 14)).toEqual(["Plugin", "frameworks", "such as JUCE"]);
    expect(wrapLabel("Independent Tech Entrepreneurship", 16)).toEqual(["Independent Tech", "Entrepreneurship"]);
  });

  it("keeps a single long word whole", () => {
    expect(wrapLabel("Entrepreneurship", 8)).toEqual(["Entrepreneurship"]);
  });
});
