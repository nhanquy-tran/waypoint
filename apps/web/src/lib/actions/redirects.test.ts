import { describe, expect, it } from "vitest";
import { readFlash, resultRedirect } from "./redirects";

describe("redirect helpers", () => {
  it("success and failure", () => {
    expect(resultRedirect("/settings", { ok: true, redirect: "/career-map" })).toBe(
      "/career-map",
    );
    expect(resultRedirect("/settings", { ok: true })).toBe("/settings?ok=1");
    // Field errors are sorted by field name: campus before grade.
    expect(
      resultRedirect("/settings", {
        ok: false,
        error: "invalid",
        fieldErrors: { grade: "invalid", campus: "required" },
      }),
    ).toBe("/settings?error=invalid&field_campus=required&field_grade=invalid");
    // A page that does not start with "/" falls back to the dashboard.
    expect(resultRedirect("https://evil.example", { ok: true })).toBe("/dashboard?ok=1");
  });

  it("reading the flash", () => {
    const flash = readFlash({
      error: "map_failed",
      field_grade: ["invalid", "x"],
      field_name: "<script>",
      ok: "1",
    });

    expect(flash.ok).toBe(true);
    expect(flash.error).toBe("map_failed");
    // "<script>" is not a safe code, and repeated field values keep only the first.
    expect(flash.fieldErrors).toEqual({ grade: "invalid" });
  });

  it("nothing to show", () => {
    const flash = readFlash({});

    expect(flash.ok).toBe(false);
    expect(flash.error).toBeNull();
    expect(flash.fieldErrors).toEqual({});
  });
});
