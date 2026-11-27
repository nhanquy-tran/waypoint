import { CounselorView } from "@/components/counselor-view";
import { loadStudentContext } from "@/lib/app/student-page";
import type { Student } from "@/lib/counselor/students";
import { asStudentRepoClient } from "@/lib/supabase/repo-client";
import { createClient } from "@/lib/supabase/server";

type CohortSummary = {
  students: number;
  withMap: number;
  unreviewed: number;
  needsDiscussion: number;
  topThemes: { id: string; count: number }[];
  topInterests: { id: string; count: number }[];
};

type CounselorStudentRow = {
  id: string;
  display_name: string;
  email: string;
  grade: number | null;
  themes: string[] | null;
  has_map: boolean;
  review: string | null;
  saved: number | string;
  completed: number | string;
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

  // Aggregated in SQL (platform notes: PostgREST returns at most 1000 rows).
  const gradeArg = grade === null ? undefined : { p_grade: grade };
  const [summaryRes, studentsRes] = await Promise.all([
    repo.rpc("counselor_cohort_summary", gradeArg),
    repo.rpc("counselor_students", gradeArg),
  ]);

  const summary: CohortSummary = (summaryRes.data as CohortSummary | null) ?? {
    students: 0,
    withMap: 0,
    unreviewed: 0,
    needsDiscussion: 0,
    topThemes: [],
    topInterests: [],
  };

  const rows = (Array.isArray(studentsRes.data) ? studentsRes.data : []) as CounselorStudentRow[];
  const students: Student[] = rows.map((row) => ({
    id: row.id,
    displayName: row.display_name,
    email: row.email,
    grade: row.grade,
    themes: row.themes ?? [],
    hasMap: row.has_map,
    review: row.review === "reviewed" || row.review === "needs_discussion" ? row.review : null,
    saved: Number(row.saved),
    completed: Number(row.completed),
  }));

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
