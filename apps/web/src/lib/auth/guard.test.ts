import { describe, expect, it } from "vitest";
import { guardDecision, languageSwitch } from "./guard";

describe("guardDecision", () => {
  it("signed out", () => {
    const noUser = null;

    // Public paths are open to everyone.
    expect(guardDecision("/", noUser)).toEqual({ action: "allow" });
    expect(guardDecision("/privacy", noUser)).toEqual({ action: "allow" });
    expect(guardDecision("/api/quiz-chat", noUser)).toEqual({ action: "allow" });
    expect(guardDecision("/auth/callback", noUser)).toEqual({ action: "allow" });

    // App paths need a user: next is the path URL-encoded.
    // encodeURIComponent("/career-map") === "%2Fcareer-map"
    expect(guardDecision("/career-map", noUser)).toEqual({
      action: "redirect",
      to: "/login?next=%2Fcareer-map",
    });
    // encodeURIComponent("/counselor/students/1") === "%2Fcounselor%2Fstudents%2F1"
    expect(guardDecision("/counselor/students/1", noUser)).toEqual({
      action: "redirect",
      to: "/login?next=%2Fcounselor%2Fstudents%2F1",
    });
  });

  it("roles", () => {
    const student = { role: "student" as const };
    const counselor = { role: "counselor" as const };
    const partner = { role: "partner" as const };
    const admin = { role: "admin" as const };
    const staffPaths = ["/counselor", "/partner/activities", "/admin"] as const;

    // A student has no staff role, so every staff path goes back to the dashboard.
    for (const path of staffPaths) {
      expect(guardDecision(path, student)).toEqual({ action: "redirect", to: "/dashboard" });
    }

    // A counselor is allowed only on /counselor.
    expect(guardDecision("/counselor", counselor)).toEqual({ action: "allow" });
    expect(guardDecision("/partner/activities", counselor)).toEqual({
      action: "redirect",
      to: "/dashboard",
    });
    expect(guardDecision("/admin", counselor)).toEqual({ action: "redirect", to: "/dashboard" });

    // A partner is allowed only on /partner/activities.
    expect(guardDecision("/counselor", partner)).toEqual({ action: "redirect", to: "/dashboard" });
    expect(guardDecision("/partner/activities", partner)).toEqual({ action: "allow" });
    expect(guardDecision("/admin", partner)).toEqual({ action: "redirect", to: "/dashboard" });

    // An admin is allowed on all three staff areas.
    expect(guardDecision("/counselor", admin)).toEqual({ action: "allow" });
    expect(guardDecision("/partner/activities", admin)).toEqual({ action: "allow" });
    expect(guardDecision("/admin", admin)).toEqual({ action: "allow" });
  });

  it("signed in", () => {
    const student = { role: "student" as const };

    // A signed-in user skips the login page.
    expect(guardDecision("/login", student)).toEqual({ action: "redirect", to: "/dashboard" });
    // ...and is allowed on app pages.
    expect(guardDecision("/progress", student)).toEqual({ action: "allow" });
  });
});

describe("languageSwitch", () => {
  it("switches a signed-in app page and drops the lang parameter", () => {
    expect(languageSwitch("/dashboard", "?lang=vi")).toEqual({ lang: "vi", search: "" });
    expect(languageSwitch("/activities", "?tab=saved&lang=en")).toEqual({ lang: "en", search: "?tab=saved" });
  });

  it("leaves public pages, unknown languages and other queries alone", () => {
    expect(languageSwitch("/about", "?lang=vi")).toBeNull();
    expect(languageSwitch("/dashboard", "?lang=fr")).toBeNull();
    expect(languageSwitch("/dashboard", "?tab=x")).toBeNull();
  });
});
