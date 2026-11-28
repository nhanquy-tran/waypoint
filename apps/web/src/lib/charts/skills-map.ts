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

const CENTER = { x: 200, y: 200 };
const THEME_RADIUS = 90;
const SKILL_RADIUS = 170;
const SKILL_SPREAD_DEGREES = 50;
const MAX_SKILLS_PER_THEME = 6;
const DEGREES_TO_RADIANS = Math.PI / 180;

const round1 = (value: number): number => Math.round(value * 10) / 10;

const pointAt = (angleDegrees: number, radius: number): { x: number; y: number } => ({
  x: round1(CENTER.x + radius * Math.cos(angleDegrees * DEGREES_TO_RADIANS)),
  y: round1(CENTER.y + radius * Math.sin(angleDegrees * DEGREES_TO_RADIANS)),
});

export function layoutSkillsMap(map: CareerMap): SkillsMapLayout {
  const themes = [...map.themes].sort((a, b) => a.rank - b.rank);
  const themeAngles = themes.map((_, index) => -90 + index * 120);

  const layoutThemes: SkillsMapTheme[] = themes.map((theme, index) => ({
    id: theme.id,
    title: theme.title,
    ...pointAt(themeAngles[index], THEME_RADIUS),
  }));

  const skills: SkillsMapSkill[] = [];

  for (const [index, theme] of themes.entries()) {
    const themeAngle = themeAngles[index];
    const entries = [
      ...theme.technicalSkills.map((name) => ({ name, kind: "technical" as const })),
      ...theme.softSkills.map((name) => ({ name, kind: "soft" as const })),
    ].slice(0, MAX_SKILLS_PER_THEME);

    entries.forEach((entry, skillIndex) => {
      const angle =
        entries.length === 1
          ? themeAngle
          : themeAngle -
            SKILL_SPREAD_DEGREES +
            (skillIndex * 2 * SKILL_SPREAD_DEGREES) / (entries.length - 1);

      skills.push({
        theme: theme.id,
        name: entry.name,
        kind: entry.kind,
        ...pointAt(angle, SKILL_RADIUS),
        anchor: `skill-${theme.id}-${skillIndex}`,
      });
    });
  }

  return { center: CENTER, themes: layoutThemes, skills };
}
