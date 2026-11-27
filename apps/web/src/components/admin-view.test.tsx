import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { messages } from "@waypoint/shared";
import { AdminView, type AdminOverview, type AdminUser } from "./admin-view";

// Read a dictionary value by string key; missing keys yield "" so the scenario
// fails on the render, not a lookup. The component's own typed `t(...)` calls
// enforce that every `admin.*` key exists at typecheck time.
function text(locale: "en" | "vi", key: string): string {
  return ((locale === "en" ? messages.en : messages.vi) as unknown as Record<string, string>)[key] ?? "";
}

const overview: AdminOverview = {
  usersByRole: { student: 3, counselor: 0, partner: 0, admin: 0 },
  quizzes: 0,
  maps: { total: 0, today: 0, week: 0 },
  connections: 0,
  pendingRequests: 0,
  aiUsesToday: 7,
};

const users: AdminUser[] = [
  { id: "minh", displayName: "Minh", email: "minh@school.edu.vn", role: "student" },
  { id: "hoa", displayName: "Hoa", email: "hoa@school.edu.vn", role: "counselor" },
  { id: "bao", displayName: "Bao", email: "bao@partner.example", role: "partner" },
];

describe("AdminView", () => {
  it("filtered users", () => {
    const html = renderToStaticMarkup(
      <AdminView locale="en" overview={overview} users={users} roleFilter="counselor" query=" HOA " />,
    );

    // aiUsesToday is the only 7; every other overview count is 0.
    expect(html).toContain("7");
    // Role filter plus the trimmed, case-insensitive query keeps Hoa only.
    expect(html).toContain("Hoa");
    expect(html).not.toContain("Minh");
    expect(html).not.toContain("Bao");

    // Hoa's role-change form (the one carrying a hidden userId) has counselor selected.
    const roleForm =
      html.match(/<form[\s\S]*?<\/form>/g)?.find((form) => form.includes('name="userId"')) ?? "";
    expect(roleForm).toContain('value="hoa"');
    expect(roleForm).toMatch(/<select[^>]*name="role"/);
    const counselorOption = roleForm.match(/<option[^>]*value="counselor"[^>]*>/)?.[0] ?? "";
    expect(counselorOption).toContain("selected");
  });

  it("no users match", () => {
    const html = renderToStaticMarkup(
      <AdminView locale="vi" overview={overview} users={users} roleFilter="all" query="zzz" />,
    );

    expect(html).toContain(text("vi", "admin.noUsers"));
  });
});
