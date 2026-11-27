import type { Axis } from "./radar";

export type MatchStudent = {
  themes: string[];
  interests: string[];
  shape: Partial<Record<Axis, number>>;
};

export type MatchScores = {
  similar: number;
  complementary: number;
};

export function matchScores(a: MatchStudent, b: MatchStudent): MatchScores {
  throw new Error("not implemented");
}
