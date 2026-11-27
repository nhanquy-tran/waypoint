import { describe, expect, it } from "vitest";
import { fakeSupabase } from "../data/fake-supabase";
import {
  isUuid,
  organisationAction,
  partnerActivityAction,
  reviewAction,
  roleChangeAction,
} from "./staff";

function fd(entries: Record<string, string>): FormData {
  const form = new FormData();
  for (const [key, value] of Object.entries(entries)) form.set(key, value);
  return form;
}

describe("staff actions", () => {
  it("valid and invalid reviews", async () => {
    const client = fakeSupabase({});

    const reviewed = await reviewAction(
      client,
      "c1",
      fd({ studentId: "s1", status: "needs_discussion", note: " Talk soon " }),
    );
    expect(reviewed).toEqual({ ok: true });
    // " Talk soon ".trim() === "Talk soon"
    expect(client.calls).toEqual([
      {
        type: "from",
        table: "map_reviews",
        method: "upsert",
        args: [
          expect.objectContaining({
            student_id: "s1",
            counselor_id: "c1",
            status: "needs_discussion",
            note: "Talk soon",
          }),
          { onConflict: "student_id" },
        ],
      },
    ]);

    const invalid = await reviewAction(
      client,
      "c1",
      fd({ studentId: "s2", status: "done", note: "Nope" }),
    );
    expect(invalid).toEqual({ ok: false, error: "invalid" });
    expect(client.calls).toHaveLength(1);
  });

  it("organisation and activity", async () => {
    const client = fakeSupabase({});

    const badWebsite = await organisationAction(
      client,
      "p1",
      fd({
        name: "Code Club",
        logo: "💻",
        blurb: "Learn to code",
        contactEmail: "hi@example.com",
        website: "http://x.example",
      }),
    );
    expect(badWebsite.ok).toBe(false);
    if (!badWebsite.ok) {
      expect(badWebsite.error).toBe("invalid");
      expect(badWebsite.fieldErrors?.website).toBeTruthy();
    }
    expect(client.calls).toHaveLength(0);

    const activity = await partnerActivityAction(
      client,
      fd({
        title: "Robotics Club",
        summary: "Build robots",
        category: "technology",
        commitment: "2 hours a week",
        skills: "a, b",
        organisationId: "o1",
      }),
    );
    expect(activity).toEqual({ ok: true });
    // "a, b" split on commas and trimmed is ["a", "b"]
    expect(client.calls).toHaveLength(1);
    expect(client.calls[0]).toEqual({
      type: "from",
      table: "activities",
      method: "insert",
      args: [
        expect.objectContaining({
          title: "Robotics Club",
          summary: "Build robots",
          category: "technology",
          commitment: "2 hours a week",
          skills: ["a", "b"],
          organisation_id: "o1",
          is_example: false,
        }),
      ],
    });
  });

  it("update with no matching row", async () => {
    const client = fakeSupabase({ tables: { organisations: { rows: [] } } });

    const result = await organisationAction(
      client,
      "p1",
      fd({
        id: "org-1",
        name: "Code Club",
        logoEmoji: "💻",
        blurb: "Learn to code",
        contactEmail: "hi@example.com",
        website: "https://code.example",
      }),
    );
    expect(result).toEqual({ ok: false, error: "not_found" });
  });

  it("uuid check", () => {
    expect(isUuid("3f2a1c9e-8b7d-4e6f-9a0b-1c2d3e4f5a6b")).toBe(true);
    expect(isUuid("../admin")).toBe(false);
    expect(isUuid("")).toBe(false);
  });

  it("role changes", async () => {
    const okClient = fakeSupabase({ rpcs: { admin_set_role: { data: null } } });
    const forbiddenClient = fakeSupabase({
      rpcs: { admin_set_role: { error: { code: "42501", message: "admin only" } } },
    });

    const ok = await roleChangeAction(okClient, fd({ userId: "u2", role: "counselor" }));
    expect(ok).toEqual({ ok: true });
    expect(okClient.calls).toEqual([
      { type: "rpc", name: "admin_set_role", args: [{ p_target: "u2", p_role: "counselor" }] },
    ]);

    const forbidden = await roleChangeAction(
      forbiddenClient,
      fd({ userId: "u2", role: "counselor" }),
    );
    expect(forbidden).toEqual({ ok: false, error: "forbidden" });

    const invalid = await roleChangeAction(okClient, fd({ userId: "u2", role: "owner" }));
    expect(invalid).toEqual({ ok: false, error: "invalid" });
    expect(okClient.calls).toHaveLength(1);
  });
});
