import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { messages, t } from "@waypoint/shared";
import { Landing } from "./landing";

const FEATURE_KEYS = [
  "landing.feature1.title",
  "landing.feature2.title",
  "landing.feature3.title",
  "landing.feature4.title",
] as const;

const STEP_KEYS = [
  "landing.step1.title",
  "landing.step2.title",
  "landing.step3.title",
  "landing.step4.title",
] as const;

// Read a dictionary value by string key; missing keys yield "" so the scenario fails on the render, not a lookup.
function text(locale: "en" | "vi", key: string): string {
  return ((locale === "en" ? messages.en : messages.vi) as unknown as Record<string, string>)[key] ?? "";
}

describe("Landing", () => {
  it("English landing page", () => {
    const html = renderToStaticMarkup(<Landing locale="en" />);
    expect(html).toContain(t("en", "landing.headline"));
    for (const key of FEATURE_KEYS) {
      expect(html).toContain(text("en", key));
    }
    for (const key of STEP_KEYS) {
      expect(html).toContain(text("en", key));
    }
    expect(html).toContain('href="/login"');
    expect(html).toContain('href="/about"');
    expect(html).toContain('href="/privacy"');
    expect(html).toContain('href="/terms"');
  });

  it("Vietnamese landing page", () => {
    const html = renderToStaticMarkup(<Landing locale="vi" />);
    expect(html).toContain(t("vi", "landing.headline"));
    expect(html).toContain(t("vi", "landing.getStarted"));
    expect(html).not.toContain(t("en", "landing.getStarted"));
    const rootTag = html.slice(0, html.indexOf(">"));
    expect(rootTag).toContain('lang="vi"');
    expect(html).toContain("?lang=en");
  });

  it("dictionary keys", () => {
    const keys = [
      "landing.subhead",
      "landing.feature1.title",
      "landing.feature1.text",
      "landing.feature2.title",
      "landing.feature2.text",
      "landing.feature3.title",
      "landing.feature3.text",
      "landing.feature4.title",
      "landing.feature4.text",
      "landing.step1.title",
      "landing.step1.text",
      "landing.step2.title",
      "landing.step2.text",
      "landing.step3.title",
      "landing.step3.text",
      "landing.step4.title",
      "landing.step4.text",
      "footer.about",
      "footer.privacy",
      "footer.terms",
      "footer.language",
    ];
    for (const key of keys) {
      expect(key in messages.en, `${key} in English`).toBe(true);
      expect(key in messages.vi, `${key} in Vietnamese`).toBe(true);
      expect(text("en", key), `${key} in English`).not.toBe("");
      expect(text("vi", key), `${key} in Vietnamese`).not.toBe("");
    }
  });
});
