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

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-quiz", name: { en: "First steps", vi: "Bước đầu tiên" } },
  { id: "map-explorer", name: { en: "Map explorer", vi: "Khám phá bản đồ" } },
  { id: "saver", name: { en: "On my path", vi: "Trên hành trình của tôi" } },
  { id: "finisher", name: { en: "Finisher", vi: "Người hoàn thành" } },
  { id: "reflector", name: { en: "Reflector", vi: "Người suy ngẫm" } },
  {
    id: "deep-thinker",
    name: { en: "Deep thinker", vi: "Người suy nghĩ sâu sắc" },
  },
];

type Counts = Required<AchievementCounts>;

const RULES: Record<string, (counts: Counts) => boolean> = {
  "first-quiz": (counts) => counts.quizzes >= 1,
  "map-explorer": (counts) => counts.mapsViewed >= 1,
  saver: (counts) => counts.saved >= 1,
  finisher: (counts) => counts.completed >= 1,
  reflector: (counts) => counts.reflections >= 1,
  "deep-thinker": (counts) => counts.reflections >= 5,
};

function asCount(value: number | undefined): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    return 0;
  }
  return value;
}

export function unlockedAchievements(counts: AchievementCounts): string[] {
  const normalized: Counts = {
    quizzes: asCount(counts.quizzes),
    mapsViewed: asCount(counts.mapsViewed),
    saved: asCount(counts.saved),
    completed: asCount(counts.completed),
    reflections: asCount(counts.reflections),
  };

  return ACHIEVEMENTS.filter((achievement) =>
    RULES[achievement.id](normalized),
  ).map((achievement) => achievement.id);
}
