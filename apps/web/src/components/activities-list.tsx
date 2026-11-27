import type { Activity, ActivityTab, SavedStatus } from "../lib/activities/view";

export function ActivitiesList(_props: {
  locale: "en" | "vi";
  activities: Activity[];
  saved: Record<string, SavedStatus>;
  tab: ActivityTab;
  query: string;
}): never {
  throw new Error("not implemented");
}
