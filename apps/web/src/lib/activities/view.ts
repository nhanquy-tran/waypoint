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
  const trimmed = query.trim().toLowerCase();
  return activities.filter((activity) => {
    if (tab !== "all" && saved[activity.id] !== tab) return false;
    return trimmed === "" || activity.title.toLowerCase().includes(trimmed);
  });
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

function isSavedStatus(value: string | undefined): value is SavedStatus {
  return value === "saved" || value === "in_progress" || value === "completed";
}

export async function activityAction(
  deps: ActivityActionDeps,
  action: ActivityAction,
): Promise<ActivityActionResult> {
  try {
    switch (action.kind) {
      case "save":
        await deps.save(action.id);
        return { ok: true };
      case "status":
        if (!isSavedStatus(action.status)) return { ok: false, error: "invalid" };
        await deps.setStatus(action.id, action.status);
        return { ok: true };
      case "remove":
        await deps.remove(action.id);
        return { ok: true };
      default:
        return { ok: false, error: "invalid" };
    }
  } catch (error) {
    if ((error as { code?: unknown }).code === "23505") {
      return { ok: false, error: "already_saved" };
    }
    return { ok: false, error: "failed" };
  }
}
