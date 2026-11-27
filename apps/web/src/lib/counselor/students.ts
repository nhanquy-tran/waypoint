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
  const q = query.trim().toLowerCase();

  return students
    .filter((student) => grade === null || student.grade === grade)
    .filter(
      (student) =>
        q === "" ||
        student.displayName.toLowerCase().includes(q) ||
        student.email.toLowerCase().includes(q),
    )
    .sort((a, b) => {
      if (a.displayName < b.displayName) return -1;
      if (a.displayName > b.displayName) return 1;
      if (a.id < b.id) return -1;
      if (a.id > b.id) return 1;
      return 0;
    });
}
