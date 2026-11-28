import type { CareerMap } from "@waypoint/shared";

export type SkillsMapTheme = {
  id: string;
  title: string;
  x: number;
  y: number;
};

export type SkillsMapSkill = {
  theme: string;
  name: string;
  kind: "technical" | "soft";
  x: number;
  y: number;
  anchor: string;
};

export type SkillsMapLayout = {
  center: { x: number; y: number };
  themes: SkillsMapTheme[];
  skills: SkillsMapSkill[];
};

export function layoutSkillsMap(_map: CareerMap): SkillsMapLayout {
  throw new Error("not implemented");
}
