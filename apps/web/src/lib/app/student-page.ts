import { redirect } from "next/navigation";
import type { GettingStartedState } from "@waypoint/shared";
import {
  createStudentRepo,
  type Profile,
  type Result,
  type StudentRepo,
  type StudentRepoWithLinkup,
} from "../data/student-repo";
import { createClient } from "../supabase/server";
import { asStudentRepoClient } from "../supabase/repo-client";

export type StudentContext = {
  repo: StudentRepoWithLinkup;
  userId: string;
  name: string;
  locale: "en" | "vi";
  role: Profile["role"];
  profile: Result<Profile>;
};

// Shared load for every signed-in student page: the Supabase session, the
// repository and the profile that supplies the locale, name and role.
export async function loadStudentContext(): Promise<StudentContext> {
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/login");

  const repo = createStudentRepo(asStudentRepoClient(client), user.id);
  const profile = await repo.profile();
  return {
    repo,
    userId: user.id,
    name: profile.ok ? profile.value.displayName : "",
    locale: profile.ok ? profile.value.language : "en",
    role: profile.ok ? profile.value.role : "student",
    profile,
  };
}

export async function loadGettingStarted(
  repo: StudentRepo,
  profile: Result<Profile>,
): Promise<GettingStartedState> {
  const [quizAnswers, latestMap, saved] = await Promise.all([
    repo.quizAnswers(),
    repo.latestMap(),
    repo.saved(),
  ]);
  return {
    signedIn: true,
    profileComplete:
      profile.ok &&
      profile.value.displayName !== "" &&
      profile.value.campus !== null &&
      profile.value.grade !== null,
    quizDone: quizAnswers.ok && quizAnswers.value !== null,
    mapViewed: latestMap.ok && latestMap.value !== null,
    activitySaved: saved.ok && Object.keys(saved.value).length > 0,
  };
}
