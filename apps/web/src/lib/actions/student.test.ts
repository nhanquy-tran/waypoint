import { describe, expect, it, vi, type Mock } from "vitest";
import type { QuizAnswers } from "@waypoint/shared";
import type { StudentRepo } from "../data/student-repo";
import {
  activityFormAction,
  answerIntroAction,
  deleteAccountAction,
  introAction,
  linkupProfileAction,
  reflectionAction,
  saveSettingsAction,
  submitQuizAction,
} from "./student";

// The actions talk to StudentRepo, plus the LinkUp write method the pages need.
type FakeRepo = Record<keyof StudentRepo | "saveLinkupProfile", Mock>;

const answers: QuizAnswers = {
  interests: ["coding"],
  interestNotes: {},
  strengths: ["analysis"],
  team: "build",
  style: "planner",
  values: ["learning"],
  goals: ["tech-career"],
};

function fd(entries: Record<string, string>): FormData {
  const form = new FormData();
  for (const [key, value] of Object.entries(entries)) form.set(key, value);
  return form;
}

function makeRepo(): FakeRepo {
  const write = () => vi.fn().mockResolvedValue({ ok: true, value: null });
  return {
    profile: write(),
    counts: write(),
    quizAnswers: write(),
    saveQuizAnswers: write(),
    latestMap: write(),
    saveMap: write(),
    activities: write(),
    saved: write(),
    saveActivity: write(),
    setActivityStatus: write(),
    removeActivity: write(),
    reflections: write(),
    addReflection: write(),
    reviewNote: write(),
    directory: write(),
    requests: write(),
    sendIntro: write(),
    answerIntro: write(),
    introContact: write(),
    consumeQuota: write(),
    deleteAccount: write(),
    updateProfile: write(),
    saveLinkupProfile: write(),
  };
}

describe("student actions", () => {
  it("settings and delete", async () => {
    const repo = makeRepo();

    const first = await saveSettingsAction(
      repo,
      fd({ displayName: " Minh ", campus: "Times City", grade: "10", language: "vi" }),
      "vi",
    );
    const second = await saveSettingsAction(
      repo,
      fd({ displayName: "Minh", campus: "Times City", grade: "13", language: "vi" }),
      "vi",
    );
    const deleted = await deleteAccountAction(repo, fd({ confirmation: "DELETE" }), "vi");

    expect(first.ok).toBe(true);
    expect(repo.updateProfile).toHaveBeenCalledTimes(1);
    // " Minh " trims to "Minh" and grade "10" normalises to the number 10.
    expect(repo.updateProfile).toHaveBeenCalledWith({
      display_name: "Minh",
      campus: "Times City",
      grade: 10,
      language: "vi",
    });

    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.fieldErrors).toEqual({ grade: "invalid" });

    expect(deleted).toEqual({ ok: true, redirect: "/" });
  });

  it("submit with the rule-based fallback", async () => {
    const repo = makeRepo();
    // consumeQuota returns the quota error, so generateCareerMap falls back to rules.
    repo.consumeQuota.mockResolvedValue({ ok: false, error: "quota" });

    const result = await submitQuizAction(
      repo,
      fd({ answers: JSON.stringify(answers) }),
      "vi",
    );

    expect(repo.saveQuizAnswers).toHaveBeenCalledWith(answers);
    expect(repo.saveMap).toHaveBeenCalledWith("rules", expect.any(Object));
    expect(result).toEqual({ ok: true, redirect: "/career-map" });
  });

  it("unreadable answers", async () => {
    const repo = makeRepo();

    const result = await submitQuizAction(repo, fd({ answers: "not json" }), "en");

    expect(result).toEqual({ ok: false, error: "invalid" });
    expect(repo.saveQuizAnswers).not.toHaveBeenCalled();
    expect(repo.saveMap).not.toHaveBeenCalled();
    expect(repo.consumeQuota).not.toHaveBeenCalled();
  });

  it("limits", async () => {
    const repo = makeRepo();

    const reflection = await reflectionAction(repo, fd({ body: "   " }), "en");
    expect(reflection).toEqual({ ok: false, error: "invalid" });
    expect(repo.addReflection).not.toHaveBeenCalled();

    const intro = await introAction(
      repo,
      fd({ recipient: "u2", topic: "a".repeat(81), message: "Hello" }),
      "en",
    );
    expect(intro).toEqual({ ok: false, error: "invalid" });
    expect(repo.sendIntro).not.toHaveBeenCalled();

    const nine = await linkupProfileAction(
      repo,
      fd({ interests: "a, b, c, d, e, f, g, h, i" }),
      "en",
    );
    expect(nine).toEqual({ ok: false, error: "invalid" });
    expect(repo.saveLinkupProfile).not.toHaveBeenCalled();

    // `" coding , , design "` trims to `coding` and `design`, dropping the empty item.
    const trimmed = await linkupProfileAction(
      repo,
      fd({
        lookingFor: "A designer",
        project: "Study app",
        interests: " coding , , design ",
        strengths: "analysis",
      }),
      "en",
    );
    expect(trimmed.ok).toBe(true);
    expect(repo.saveLinkupProfile).toHaveBeenCalledWith(
      expect.objectContaining({ interests: ["coding", "design"] }),
    );
  });

  it("repository down", async () => {
    const repo = makeRepo();
    repo.addReflection.mockResolvedValue({ ok: false, error: "unavailable" });
    repo.saveActivity.mockResolvedValue({ ok: false, error: "unavailable" });

    const reflection = await reflectionAction(repo, fd({ body: "Valid reflection" }), "en");
    const activity = await activityFormAction(repo, fd({ kind: "save", id: "a1" }), "en");

    expect(reflection.ok).toBe(false);
    expect(activity.ok).toBe(false);
  });

  it("successful writes", async () => {
    const repo = makeRepo();

    const reflection = await reflectionAction(repo, fd({ body: "Learned a lot" }), "en");
    expect(reflection).toEqual({ ok: true });
    expect(repo.addReflection).toHaveBeenCalledWith("Learned a lot", undefined);

    const intro = await introAction(
      repo,
      fd({ recipient: "u2", topic: "Maths", message: "Hi" }),
      "en",
    );
    expect(intro).toEqual({ ok: true });
    expect(repo.sendIntro).toHaveBeenCalledWith("u2", "Maths", "Hi");

    const activity = await activityFormAction(repo, fd({ kind: "save", id: "a1" }), "en");
    expect(activity).toEqual({ ok: true });
    expect(repo.saveActivity).toHaveBeenCalledWith("a1");
  });

  it("answer intro", async () => {
    const repo = makeRepo();

    const ok = await answerIntroAction(repo, fd({ id: "r1", accept: "true" }), "en");
    expect(ok).toEqual({ ok: true });
    expect(repo.answerIntro).toHaveBeenCalledWith("r1", true);

    const bad = await answerIntroAction(repo, fd({ id: "r1", accept: "maybe" }), "en");
    expect(bad).toEqual({ ok: false, error: "invalid" });
    expect(repo.answerIntro).toHaveBeenCalledTimes(1);

    const empty = await answerIntroAction(repo, fd({ id: "", accept: "true" }), "en");
    expect(empty).toEqual({ ok: false, error: "invalid" });
    expect(repo.answerIntro).toHaveBeenCalledTimes(1);
  });

  it("settings and delete failures", async () => {
    const repo = makeRepo();
    repo.updateProfile.mockResolvedValue({ ok: false, error: "unavailable" });

    const settings = await saveSettingsAction(
      repo,
      fd({ displayName: "Minh", campus: "Times City", grade: "10", language: "vi" }),
      "vi",
    );
    expect(settings).toEqual({ ok: false, error: "unavailable" });

    const wrong = await deleteAccountAction(repo, fd({ confirmation: "DELETE ME" }), "en");
    expect(wrong).toEqual({ ok: false, error: "confirm" });
    expect(repo.deleteAccount).not.toHaveBeenCalled();
  });

  it("invalid quiz answers shape", async () => {
    const repo = makeRepo();
    const result = await submitQuizAction(
      repo,
      fd({
        answers: JSON.stringify({
          ...answers,
          interests: ["coding", "maths", "science", "music"],
        }),
      }),
      "en",
    );

    expect(result).toEqual({
      ok: false,
      error: "invalid",
      fieldErrors: { interests: "too_many" },
    });
    expect(repo.saveQuizAnswers).not.toHaveBeenCalled();
    expect(repo.consumeQuota).not.toHaveBeenCalled();
  });
});
