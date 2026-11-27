import { redirect } from "next/navigation";
import { StudentDetail } from "@/components/counselor-view";
import { readFlash, resultRedirect } from "@/lib/actions/redirects";
import { isUuid, reviewAction } from "@/lib/actions/staff";
import { loadStudentContext } from "@/lib/app/student-page";
import type { Student } from "@/lib/counselor/students";
import { asStudentRepoClient } from "@/lib/supabase/repo-client";
import { createClient } from "@/lib/supabase/server";

type ProfileRow = {
  id: string;
  display_name: string;
  email: string;
  grade: number | null;
  role: string;
};
type CareerMapRow = { user_id: string; map: { themes?: { id: string }[] } };
type ReviewRow = { student_id: string; status: "reviewed" | "needs_discussion"; note: string };
type SavedRow = { activity_id: string; status: "saved" | "in_progress" | "completed" };
type ActivityRow = { id: string; title: string };

async function saveReview(formData: FormData) {
  "use server";
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/login");

  const result = await reviewAction(asStudentRepoClient(client), user.id, formData);

  const studentId = formData.get("studentId");
  const target =
    typeof studentId === "string" && isUuid(studentId)
      ? `/counselor/students/${studentId}`
      : "/counselor";
  redirect(resultRedirect(target, result));
}

export default async function CounselorStudentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await loadStudentContext();
  const { id } = await params;

  const client = await createClient();
  const repo = asStudentRepoClient(client);

  const [profileRes, mapsRes, reviewRes, savedRes, activitiesRes] = await Promise.all([
    repo.from("profiles").select().eq("id", id).maybeSingle(),
    repo.from("career_maps").select().eq("user_id", id).order("created_at", { ascending: false }),
    repo.from("map_reviews").select().eq("student_id", id).maybeSingle(),
    repo.from("saved_activities").select().eq("user_id", id),
    repo.from("activities").select(),
  ]);

  const profile = profileRes.data as ProfileRow | null;
  if (!profile || profile.role !== "student") redirect("/counselor");

  const maps = (mapsRes.data ?? []) as CareerMapRow[];
  const review = reviewRes.data as ReviewRow | null;
  const saved = (savedRes.data ?? []) as SavedRow[];
  const activities = (activitiesRes.data ?? []) as ActivityRow[];
  const titleById = new Map(activities.map((row) => [row.id, row.title]));

  const student: Student = {
    id: profile.id,
    displayName: profile.display_name,
    email: profile.email,
    grade: profile.grade,
    themes: maps[0] && maps[0].map.themes ? maps[0].map.themes.map((theme) => theme.id) : [],
    hasMap: maps.length > 0,
    review: review ? review.status : null,
    saved: saved.length,
    completed: saved.filter((row) => row.status === "completed").length,
  };

  const savedActivities = saved.map((row) => ({
    title: titleById.get(row.activity_id) ?? "",
    status: row.status,
  }));

  const flash = readFlash(await searchParams);

  return (
    <StudentDetail
      locale={locale}
      student={student}
      savedActivities={savedActivities}
      note={review?.note ?? ""}
      error={flash.error}
      action={saveReview}
    />
  );
}
