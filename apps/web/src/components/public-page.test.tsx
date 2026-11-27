import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { messages } from "@waypoint/shared";
import { PublicPage } from "./public-page";

const PAGES = ["about", "privacy", "terms"] as const;
type Page = (typeof PAGES)[number];

const SECTIONS: Record<Page, readonly string[]> = {
  about: ["mission", "how", "contact"],
  privacy: ["collect", "use", "who", "ai", "keep", "rights", "contact"],
  terms: ["who", "kind", "ai", "examples", "content", "asis"],
};

// Read a dictionary value by string key; missing keys yield "" so the scenario fails on the render, not a lookup.
function text(locale: "en" | "vi", key: string): string {
  return ((locale === "en" ? messages.en : messages.vi) as unknown as Record<string, string>)[key] ?? "";
}

describe("PublicPage", () => {
  it("privacy in English", () => {
    const html = renderToStaticMarkup(<PublicPage locale="en" page="privacy" />);

    const pageTitle = text("en", "privacy.title");
    expect(pageTitle, "privacy.title in English").not.toBe("");
    expect(html).toContain(pageTitle);

    let previous = -1;
    for (const section of SECTIONS.privacy) {
      const title = text("en", `privacy.${section}.title`);
      expect(title, `privacy.${section}.title in English`).not.toBe("");
      const index = html.indexOf(title);
      expect(index, `section "${title}" appears`).toBeGreaterThanOrEqual(0);
      expect(index, `section "${title}" after the previous`).toBeGreaterThan(previous);
      previous = index;
    }

    expect(html).toContain("Anthropic");
    expect(html).toContain("Delete my account");
    expect(html).toContain("28/11/2026");
    expect(html).toContain('href="/"');
  });

  it("about and terms in Vietnamese", () => {
    for (const page of ["about", "terms"] as const) {
      const html = renderToStaticMarkup(<PublicPage locale="vi" page={page} />);
      const viTitle = text("vi", `${page}.title`);
      const enTitle = text("en", `${page}.title`);
      expect(viTitle, `${page}.title in Vietnamese`).not.toBe("");
      expect(html).toContain(viTitle);
      expect(html).not.toContain(enTitle);
    }
  });

  it("dictionary keys", () => {
    const keys = PAGES.flatMap((page) => [
      `${page}.title`,
      ...SECTIONS[page].flatMap((section) => [
        `${page}.${section}.title`,
        `${page}.${section}.body`,
      ]),
    ]);
    keys.push("public.updated");
    for (const key of keys) {
      expect(key in messages.en, `${key} in English`).toBe(true);
      expect(key in messages.vi, `${key} in Vietnamese`).toBe(true);
      expect(text("en", key), `${key} in English`).not.toBe("");
      expect(text("vi", key), `${key} in Vietnamese`).not.toBe("");
    }
  });
});
