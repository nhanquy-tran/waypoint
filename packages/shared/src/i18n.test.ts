import { describe, expect, it } from "vitest";
import { isLocale, messages, t, type MessageKey } from "./i18n";

describe("i18n dictionary", () => {
  it("every key exists in both languages", () => {
    const enKeys = Object.keys(messages.en).sort();
    const viKeys = Object.keys(messages.vi).sort();
    expect(viKeys).toEqual(enKeys);
    expect(enKeys).toContain("nav.settings");
    expect(enKeys).toContain("landing.headline");
    for (const key of enKeys) {
      expect(messages.en[key as MessageKey]).not.toBe("");
      expect(messages.vi[key as MessageKey]).not.toBe("");
    }
  });

  it("Vietnamese and English lookups", () => {
    expect(t("vi", "nav.settings")).toBe("Cài đặt");
    expect(t("en", "nav.settings")).toBe("Settings");
  });

  it("unknown locale falls back to English", () => {
    expect(t("fr", "nav.discover")).toBe("Discover");
    expect(isLocale("fr")).toBe(false);
    expect(isLocale("vi")).toBe(true);
    expect(isLocale("EN")).toBe(false);
  });
});
