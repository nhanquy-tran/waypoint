import { redirect } from "next/navigation";
import { studentShape } from "@waypoint/shared";
import {
  LinkUpView,
  type LinkupProfile,
  type LinkupRequest,
  type LinkupTab,
} from "@/components/linkup-view";
import { readFlash, resultRedirect } from "@/lib/actions/redirects";
import {
  answerIntroAction,
  introAction,
  linkupProfileAction,
} from "@/lib/actions/student";
import { loadStudentContext } from "@/lib/app/student-page";
import type { LinkupMe, Peer } from "@/lib/linkup/suggestions";
import { createStudentRepo } from "@/lib/data/student-repo";
import { createClient } from "@/lib/supabase/server";
import { asStudentRepoClient } from "@/lib/supabase/repo-client";

type DirectoryPeer = {
  user_id: string;
  display_name: string;
  campus: string | null;
  grade: number | null;
  looking_for: string;
  project: string;
  interests: string[];
  strengths: string[];
};

type IntroRequest = {
  id: string;
  otherName: string;
  topic: string;
  message: string;
  status: "pending" | "accepted" | "declined";
  direction: "sent" | "received";
};

async function sendIntro(formData: FormData) {
  "use server";
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/login");

  const repo = createStudentRepo(asStudentRepoClient(client), user.id);
  const profile = await repo.profile();
  const locale = profile.ok ? profile.value.language : "en";
  const result = await introAction(repo, formData, locale);
  redirect(resultRedirect("/linkup", result));
}

async function answerIntro(formData: FormData) {
  "use server";
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/login");

  const repo = createStudentRepo(asStudentRepoClient(client), user.id);
  const profile = await repo.profile();
  const locale = profile.ok ? profile.value.language : "en";
  const result = await answerIntroAction(repo, formData, locale);
  redirect(resultRedirect("/linkup", result));
}

async function saveProfile(formData: FormData) {
  "use server";
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/login");

  const repo = createStudentRepo(asStudentRepoClient(client), user.id);
  const profile = await repo.profile();
  const locale = profile.ok ? profile.value.language : "en";
  const result = await linkupProfileAction(repo, formData, locale);
  redirect(resultRedirect("/linkup", result));
}

export default async function LinkupPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { repo, locale } = await loadStudentContext();
  const params = await searchParams;
  const flash = readFlash(params);

  const tabParam = typeof params.tab === "string" ? params.tab : "similar";
  const tab: LinkupTab =
    tabParam === "similar" ||
    tabParam === "complementary" ||
    tabParam === "received" ||
    tabParam === "sent" ||
    tabParam === "profile"
      ? tabParam
      : "similar";

  const [quizAnswers, latestMap, directory, requests, linkupProfile] = await Promise.all([
    repo.quizAnswers(),
    repo.latestMap(),
    repo.directory(),
    repo.requests(),
    repo.linkupProfile(),
  ]);

  const interests =
    quizAnswers.ok && quizAnswers.value !== null ? quizAnswers.value.interests : [];
  const strengths =
    quizAnswers.ok && quizAnswers.value !== null ? quizAnswers.value.strengths : [];
  const themes =
    latestMap.ok && latestMap.value !== null
      ? latestMap.value.map.themes.map((theme) => theme.id)
      : [];
  const me: LinkupMe = {
    themes,
    interests,
    shape: studentShape({ strengths, interests }),
  };

  const peers: Peer[] = (directory.ok ? directory.value : []).map((row) => {
    const peer = row as DirectoryPeer;
    return {
      userId: peer.user_id,
      displayName: peer.display_name,
      campus: peer.campus ?? "",
      grade: peer.grade === null ? "" : String(peer.grade),
      lookingFor: peer.looking_for,
      project: peer.project,
      interests: peer.interests,
      strengths: peer.strengths,
      themes: [],
      shape: studentShape({ strengths: peer.strengths, interests: peer.interests }),
    };
  });

  const allRequests: IntroRequest[] = (requests.ok ? requests.value : []).map(
    (row) => row as IntroRequest,
  );
  const listedRequests = allRequests.filter((request) =>
    tab === "received" ? request.direction === "received" : request.direction === "sent",
  );
  const requestList: LinkupRequest[] = await Promise.all(
    listedRequests.map(async (request) => {
      let email: string | undefined;
      if (request.status === "accepted") {
        const contact = await repo.introContact(request.id);
        email = contact.ok ? contact.value : undefined;
      }
      return {
        id: request.id,
        otherName: request.otherName,
        topic: request.topic,
        message: request.message,
        status: request.status,
        email,
      };
    }),
  );

  const profile: LinkupProfile =
    linkupProfile.ok && linkupProfile.value !== null
      ? linkupProfile.value
      : { lookingFor: "", project: "", interests: [], strengths: [], visible: true };

  return (
    <LinkUpView
      locale={locale}
      tab={tab}
      me={me}
      peers={peers}
      requests={requestList}
      profile={profile}
      introAction={sendIntro}
      answerAction={answerIntro}
      profileAction={saveProfile}
      error={flash.error}
    />
  );
}
