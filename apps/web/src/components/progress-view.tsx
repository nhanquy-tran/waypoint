export type ProgressViewProps = {
  locale: "en" | "vi";
  completionPercent: number;
  counts: {
    reflections: number;
    completed: number;
    quizzes: number;
    mapsViewed: number;
    saved: number;
  };
  reflections: { body: string; createdAt: string }[];
  counselorNote: { status: "reviewed" | "needs_discussion"; note: string } | null;
  today: Date;
};

export function ProgressView(_props: ProgressViewProps): never {
  throw new Error("not implemented");
}
