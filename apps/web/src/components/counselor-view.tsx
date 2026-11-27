import type { Student } from "../lib/counselor/students";

export function CounselorView(props: {
  locale: "en" | "vi";
  summary: {
    students: number;
    withMap: number;
    unreviewed: number;
    needsDiscussion: number;
    topThemes: { id: string; count: number }[];
    topInterests: { id: string; count: number }[];
  };
  students: Student[];
  grade: number | null;
  query: string;
}): never {
  throw new Error(`not implemented: ${Object.keys(props).join(",")}`);
}

export function StudentDetail(props: {
  locale: "en" | "vi";
  student: Student;
  savedActivities: { title: string; status: string }[];
  note: string;
}): never {
  throw new Error(`not implemented: ${Object.keys(props).join(",")}`);
}
