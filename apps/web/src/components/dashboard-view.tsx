import type { GettingStartedState } from "@waypoint/shared";

export type DashboardCounts = {
  quizzes: number;
  mapsViewed: number;
  saved: number;
  completed: number;
  reflections: number;
  connections: number;
};

export function DashboardView(_props: {
  locale: "en" | "vi";
  name: string;
  state: GettingStartedState;
  counts: DashboardCounts;
}): never {
  throw new Error("not implemented");
}
