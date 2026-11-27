export type Student = {
  id: string;
  displayName: string;
  email: string;
  grade: number | null;
  themes: string[];
  hasMap: boolean;
  review: "reviewed" | "needs_discussion" | null;
  saved: number;
  completed: number;
};

export function filterStudents(
  students: Student[],
  grade: number | null,
  query: string,
): Student[] {
  void students;
  void grade;
  void query;
  throw new Error("not implemented");
}
