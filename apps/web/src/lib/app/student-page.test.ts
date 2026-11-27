import { describe, expect, it, vi } from "vitest";
import { redirect } from "next/navigation";
import { createClient } from "../supabase/server";
import type { Profile, Result } from "../data/student-repo";
import { createStudentRepo } from "../data/student-repo";
import { fakeSupabase } from "../data/fake-supabase";
import { loadGettingStarted, loadStudentContext } from "./student-page";

vi.mock("../supabase/server", () => ({ createClient: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));

const profileValue: Profile = {
  email: "minh@example.com",
  displayName: "Minh",
  campus: "Times City",
  grade: 10,
  language: "vi",
  role: "student",
};

function profile(overrides: Partial<Profile> = {}): Result<Profile> {
  return { ok: true, value: { ...profileValue, ...overrides } };
}

describe("loadGettingStarted", () => {
  it("reports completion from the repository and profile", async () => {
    const repo = createStudentRepo(
      fakeSupabase({
        tables: {
          quiz_responses: { rows: [{ answers: {} }] },
          saved_activities: { rows: [{ activity_id: "a1", status: "saved" }] },
        },
        rpcs: {
          latest_career_map: {
            data: [{ source: "rules", map: {}, created_at: "2026-11-27T00:00:00Z" }],
          },
        },
      }),
      "u1",
    );

    const state = await loadGettingStarted(repo, profile());

    expect(state).toEqual({
      signedIn: true,
      profileComplete: true,
      quizDone: true,
      mapViewed: true,
      activitySaved: true,
    });
  });

  it("reports incomplete when results are empty or the profile is partial", async () => {
    const repo = createStudentRepo(fakeSupabase({}), "u1");

    const state = await loadGettingStarted(repo, {
      ok: true,
      value: { ...profileValue, campus: null },
    });

    expect(state).toEqual({
      signedIn: true,
      profileComplete: false,
      quizDone: false,
      mapViewed: false,
      activitySaved: false,
    });
  });

  it("falls back when the repository is down", async () => {
    const repo = createStudentRepo(
      fakeSupabase({
        tables: {
          quiz_responses: { error: { code: "42501", message: "forbidden" } },
        },
      }),
      "u1",
    );

    const state = await loadGettingStarted(repo, { ok: false, error: "unavailable" });

    expect(state).toEqual({
      signedIn: true,
      profileComplete: false,
      quizDone: false,
      mapViewed: false,
      activitySaved: false,
    });
  });
});

describe("loadStudentContext", () => {
  it("loads the signed-in student's context", async () => {
    const client = {
      ...fakeSupabase({
        tables: {
          profiles: {
            rows: [
              {
                id: "u1",
                email: "minh@example.com",
                display_name: "Minh",
                campus: "Times City",
                grade: 10,
                language: "vi",
                role: "student",
              },
            ],
          },
        },
      }),
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { id: "u1" } } }) },
    };
    vi.mocked(createClient).mockResolvedValue(client as unknown as Awaited<ReturnType<typeof createClient>>);

    const context = await loadStudentContext();

    expect(context.userId).toBe("u1");
    expect(context.name).toBe("Minh");
    expect(context.locale).toBe("vi");
    expect(context.role).toBe("student");
  });

  it("redirects to /login without a user", async () => {
    const client = {
      ...fakeSupabase({}),
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null } }) },
    };
    vi.mocked(createClient).mockResolvedValue(client as unknown as Awaited<ReturnType<typeof createClient>>);

    await expect(loadStudentContext()).rejects.toThrow();
    expect(redirect).toHaveBeenCalledWith("/login");
  });
});
