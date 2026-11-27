import { describe, expect, it } from "vitest";
import { navItems } from "./nav";

describe("navItems", () => {
  it("each role", () => {
    const student = navItems("student");
    const counselor = navItems("counselor");
    const partner = navItems("partner");
    const admin = navItems("admin");
    const guest = navItems("guest");

    expect(student.length).toBe(8);
    expect(counselor.length).toBe(9);
    expect(partner.length).toBe(9);
    expect(admin.length).toBe(11);
    expect(guest.length).toBe(8);

    expect(student[0].href).toBe("/dashboard");
    expect(counselor[0].href).toBe("/dashboard");
    expect(partner[0].href).toBe("/dashboard");
    expect(admin[0].href).toBe("/dashboard");
    expect(guest[0].href).toBe("/dashboard");

    // The eight student links come first, in a fixed order.
    expect(student.map((item) => item.href)).toEqual([
      "/dashboard",
      "/discover",
      "/career-map",
      "/try",
      "/activities",
      "/progress",
      "/linkup",
      "/settings",
    ]);

    // Admin gets the student links plus the three staff areas, in that order.
    expect(admin.slice(-3).map((item) => item.href)).toEqual([
      "/counselor",
      "/partner",
      "/admin",
    ]);
  });
});
