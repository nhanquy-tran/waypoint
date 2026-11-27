import { CounselorView } from "@/components/counselor-view";
import { loadStudentContext } from "@/lib/app/student-page";
import type { Student } from "@/lib/counselor/students";
import { asStudentRepoClient } from "@/lib/supabase/repo-client";
import { createClient } from "@/lib/supabase/server";

type ProfileRow = {
  id: string;
  display_name: string;
  email: string;
  grade: number | null;
  role: "student" | "counselor" | "partner" | "admin";
};
type CareerMapRow = { user_id: string; map: { themes?: { id: string }[] } };
type ReviewRow = { student_id: string; status: "reviewed" | "needs_discussion" };
type SavedRow = { user_id: string; status: "saved" | "in_progress" | "completed" };
type CohortSummary = {
  students: number;
  withMap: number;
  unreviewed: number;
  needsDiscussion: number;
  topThemes: { id: string; count: number }[];
  topInterests: { id: string; count: number }[];
};

export default async function CounselorPage({
  searchParams,
}: {
  searchParams: Promise<{ grade?: string | string[]; q?: string | string[] }>;
}) {
  const { locale } = await loadStudentContext();
  const params = await searchParams;
  const gradeParam = typeof params.grade === "string" ? params.grade : "";
  const grade = /^\d+$/.test(gradeParam) ? Number(gradeParam) : null;
  const query = typeof params.q === "string" ? params.q : "";

  const client = await createClient();
  const repo = asStudentRepoClient(client);

  const [summaryRes, profilesRes, mapsRes, reviewsRes, savedRes] = await Promise.all([
    repo.rpc("counselor_cohort_summary", grade === null ? undefined : { p_grade: grade }),
    repo.from("profiles").select(),
    repo.from("career_maps").select().order("created_at", { ascending: false }),
    repo.from("map_reviews").select(),
    repo.from("saved_activities").select(),
  ]);

  const summary: CohortSummary = (summaryRes.data as CohortSummary | null) ?? {
    students: 0,
    withMap: 0,
    unreviewed: 0,
    needsDiscussion: 0,
    topThemes: [],
    topInterests: [],
  };

  const profiles = ((profilesRes.data ?? []) as ProfileRow[]).filter(
    (row) => row.role === "student",
  );
  const maps = (mapsRes.data ?? []) as CareerMapRow[];
  const reviews = (reviewsRes.data ?? []) as ReviewRow[];
  const saved = (savedRes.data ?? []) as SavedRow[];

  const latestByUser = new Map<string, CareerMapRow>();
  for (const map of maps) {
    if (!latestByUser.has(map.user_id)) latestByUser.set(map.user_id, map);
  }
  const reviewByStudent = new Map(reviews.map((row) => [row.student_id, row.status]));
  const savedCount = new Map<string, number>();
  const completedCount = new Map<string, number>();
  for (const row of saved) {
    savedCount.set(row.user_id, (savedCount.get(row.user_id) ?? 0) + 1);
    if (row.status === "completed") {
      completedCount.set(row.user_id, (completedCount.get(row.user_id) ?? 0) + 1);
    }
  }

  const students: Student[] = profiles.map((row) => {
    const map = latestByUser.get(row.id);
    return {
      id: row.id,
      displayName: row.display_name,
      email: row.email,
      grade: row.grade,
      themes: map && map.map.themes ? map.map.themes.map((theme) => theme.id) : [],
      hasMap: map !== undefined,
      review: reviewByStudent.get(row.id) ?? null,
      saved: savedCount.get(row.id) ?? 0,
      completed: completedCount.get(row.id) ?? 0,
    };
  });

  return (
    <CounselorView
      locale={locale}
      summary={summary}
      students={students}
      grade={grade}
      query={query}
    />
  );
}
