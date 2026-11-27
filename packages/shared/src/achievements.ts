export type AchievementCounts = {
  quizzes?: number;
  mapsViewed?: number;
  saved?: number;
  completed?: number;
  reflections?: number;
};

export type Achievement = {
  id: string;
  name: { en: string; vi: string };
};

export const ACHIEVEMENTS: Achievement[] = [];

export function unlockedAchievements(counts: AchievementCounts): string[] {
  throw new Error("not implemented");
}
