import { CAMPUSES, messages } from "@waypoint/shared";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SettingsForm } from "./settings-form";

// Read a dictionary value by string key; missing keys yield "" so the
// scenario fails on the render or the dictionary-keys test, not a lookup.
function text(locale: "en" | "vi", key: string): string {
  return ((locale === "en" ? messages.en : messages.vi) as unknown as Record<string, string>)[key] ?? "";
}

const email = "minh@school.edu.vn";

const profile = {
  email,
  displayName: "Minh",
  campus: "Times City",
  grade: 10,
  language: "vi",
} as const;

describe("SettingsForm", () => {
  it("Vietnamese form with an error", () => {
    const html = renderToStaticMarkup(
      <SettingsForm locale="vi" profile={profile} errors={{ displayName: "required" }} />,
    );

    expect(html).toContain(email);
    for (const campus of CAMPUSES) {
      expect(html).toContain(campus);
    }
    expect(html).toContain(text("vi", "settings.error.required"));
    expect(html).toContain(text("vi", "settings.deleteAccount"));

    // Times City and grade 10 are the pre-selected options.
    expect(html).toMatch(/<option[^>]*value="Times City"[^>]*selected/);
    expect(html).toMatch(/<option[^>]*value="10"[^>]*selected/);

    // The email is shown as text, not inside an editable input.
    expect(html).not.toContain(`value="${email}"`);
  });

  it("dictionary keys", () => {
    const settingsKeys = Object.keys(messages.en).filter((key) => key.startsWith("settings."));
    expect(settingsKeys).toContain("settings.error.required");
    expect(settingsKeys).toContain("settings.error.too_long");
    expect(settingsKeys).toContain("settings.error.invalid");
    for (const key of settingsKeys) {
      expect(text("en", key), `${key} in English`).not.toBe("");
      expect(text("vi", key), `${key} in Vietnamese`).not.toBe("");
    }
  });
});
