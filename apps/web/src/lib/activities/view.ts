export type Activity = {
  id: string;
  title: string;
  summary: string;
  category: string;
  commitment: string;
  skills: string[];
  isExample: boolean;
};

export type SavedStatus = "saved" | "in_progress" | "completed";

export type ActivityTab = "all" | SavedStatus;

export function filterActivities(
  activities: Activity[],
  saved: Record<string, SavedStatus>,
  tab: ActivityTab,
  query: string,
): Activity[] {
  void activities;
  void saved;
  void tab;
  void query;
  throw new Error("not implemented");
}

export type ActivityActionDeps = {
  save(id: string): Promise<void>;
  setStatus(id: string, status: SavedStatus): Promise<void>;
  remove(id: string): Promise<void>;
};

export type ActivityAction = {
  kind: string;
  id: string;
  status?: string;
};

export type ActivityActionResult =
  | { ok: true }
  | { ok: false; error: "already_saved" | "invalid" | "failed" };

export async function activityAction(
  deps: ActivityActionDeps,
  action: ActivityAction,
): Promise<ActivityActionResult> {
  void deps;
  void action;
  throw new Error("not implemented");
}
