import { describe, expect, it } from "vitest";
import { filterStudents, type Student } from "./students";

const students: Student[] = [
  {
    id: "minh",
    displayName: "Minh",
    email: "minh@school.edu.vn",
    grade: 10,
    themes: ["technology"],
    hasMap: true,
    review: "needs_discussion",
    saved: 2,
    completed: 1,
  },
  {
    id: "lan",
    displayName: "Lan",
    email: "lan@school.edu.vn",
    grade: 11,
    themes: ["business"],
    hasMap: true,
    review: "reviewed",
    saved: 1,
    completed: 1,
  },
  {
    id: "an",
    displayName: "An",
    email: "an@school.edu.vn",
    grade: 10,
    themes: [],
    hasMap: false,
    review: null,
    saved: 0,
    completed: 0,
  },
];

describe("filterStudents", () => {
  it("grade and search", () => {
    // Grade 10 plus "MINH" (trimmed, ignoring case) keeps only Minh.
    expect(filterStudents(students, 10, "  MINH ").map((s) => s.id)).toEqual([
      "minh",
    ]);

    // Grade null plus "@school" matches all three by email, sorted by name: An, Lan, Minh.
    expect(filterStudents(students, null, "@school").map((s) => s.id)).toEqual([
      "an",
      "lan",
      "minh",
    ]);

    // Grade 12 has no students.
    expect(filterStudents(students, 12, "").map((s) => s.id)).toEqual([]);
  });
});
