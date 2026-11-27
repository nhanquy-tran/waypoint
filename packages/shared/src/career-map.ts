import type { Axis } from "./radar";

export type CareerTheme = {
  rank: 1 | 2 | 3;
  id: string;
  title: string;
  why: string;
  subjects: string[];
  technicalSkills: string[];
  softSkills: string[];
  axes: Axis[];
};

export type CareerMap = {
  summary: string;
  themes: [CareerTheme, CareerTheme, CareerTheme];
};

export type ParseCareerMapResult =
  | { ok: true; value: CareerMap }
  | { ok: false; error: string };

export function parseCareerMap(input: unknown): ParseCareerMapResult {
  throw new Error("not implemented");
}
