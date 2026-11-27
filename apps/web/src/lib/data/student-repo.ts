import type { CareerMap, QuizAnswers } from "@waypoint/shared";

// One place for the student pages to read and write their own data through the
// user's Supabase session, mapped to view shapes with typed errors. This file
// is a stub; the developer implements it.

export type RepoError =
  | "unavailable"
  | "not_found"
  | "duplicate"
  | "quota"
  | "forbidden";

export type Result<T> =
  | { ok: true; value: T }
  | { ok: false; error: RepoError };

export type SavedStatus = "saved" | "in_progress" | "completed";

export type Profile = {
  email: string;
  displayName: string;
  campus: string | null;
  grade: number | null;
  language: "en" | "vi";
  role: "student" | "counselor" | "partner" | "admin";
};

export type StudentCounts = {
  quizzes: number;
  mapsViewed: number;
  saved: number;
  completed: number;
  reflections: number;
  connections: number;
};

export type Activity = {
  id: string;
  title: string;
  summary: string;
  category: string;
  commitment: string;
  skills: string[];
  isExample: boolean;
  organisationId: string | null;
};

export type Reflection = {
  id: string;
  body: string;
  activityId: string | null;
  createdAt: string;
};

export type ReviewNote = {
  status: "reviewed" | "needs_discussion";
  note: string;
};

export type StudentRepo = {
  profile(): Promise<Result<Profile>>;
  counts(): Promise<Result<StudentCounts>>;
  quizAnswers(): Promise<Result<QuizAnswers | null>>;
  saveQuizAnswers(answers: QuizAnswers): Promise<Result<null>>;
  latestMap(): Promise<
    Result<{ source: "ai" | "rules"; map: CareerMap; createdAt: string } | null>
  >;
  saveMap(source: "ai" | "rules", map: CareerMap): Promise<Result<null>>;
  activities(): Promise<Result<Activity[]>>;
  saved(): Promise<Result<Record<string, SavedStatus>>>;
  saveActivity(id: string): Promise<Result<null>>;
  setActivityStatus(id: string, status: SavedStatus): Promise<Result<null>>;
  removeActivity(id: string): Promise<Result<null>>;
  reflections(): Promise<Result<Reflection[]>>;
  addReflection(body: string, activityId?: string): Promise<Result<null>>;
  reviewNote(): Promise<Result<ReviewNote | null>>;
  directory(): Promise<Result<Record<string, unknown>[]>>;
  requests(): Promise<Result<Record<string, unknown>[]>>;
  sendIntro(recipient: string, topic: string, message: string): Promise<Result<null>>;
  answerIntro(id: string, accept: boolean): Promise<Result<null>>;
  introContact(id: string): Promise<Result<string>>;
  consumeQuota(kind: "chat" | "map"): Promise<Result<number>>;
  deleteAccount(confirmation: string): Promise<Result<null>>;
  updateProfile(value: Record<string, unknown>): Promise<Result<null>>;
};

export function createStudentRepo(_client: unknown, _userId: string): StudentRepo {
  throw new Error("not implemented");
}
