import { t, type MessageKey } from "@waypoint/shared";
import {
  filterActivities,
  type Activity,
  type ActivityTab,
  type SavedStatus,
} from "../lib/activities/view";

const TABS: readonly ActivityTab[] = ["all", "saved", "in_progress", "completed"];

const TAB_LABELS: Record<ActivityTab, MessageKey> = {
  all: "activities.tab.all",
  saved: "activities.tab.saved",
  in_progress: "activities.tab.inProgress",
  completed: "activities.tab.completed",
};

const STATUS_LABELS: Record<SavedStatus, MessageKey> = {
  saved: "activities.status.saved",
  in_progress: "activities.status.inProgress",
  completed: "activities.status.completed",
};

export function ActivitiesList({
  locale,
  activities,
  saved,
  tab,
  query,
}: {
  locale: "en" | "vi";
  activities: Activity[];
  saved: Record<string, SavedStatus>;
  tab: ActivityTab;
  query: string;
}) {
  const counts: Record<ActivityTab, number> = {
    all: activities.length,
    saved: activities.filter((activity) => saved[activity.id] === "saved").length,
    in_progress: activities.filter((activity) => saved[activity.id] === "in_progress").length,
    completed: activities.filter((activity) => saved[activity.id] === "completed").length,
  };

  const visible = filterActivities(activities, saved, tab, query);

  return (
    <div>
      <nav>
        {TABS.map((tabKey) => (
          <span key={tabKey}>
            {t(locale, TAB_LABELS[tabKey])} ({counts[tabKey]})
          </span>
        ))}
      </nav>

      {visible.length === 0 ? (
        <p>{t(locale, "activities.empty")}</p>
      ) : (
        <ul>
          {visible.map((activity) => {
            const status = saved[activity.id];
            return (
              <li key={activity.id}>
                <p>{activity.title}</p>
                {activity.isExample && <span>{t(locale, "activities.example")}</span>}
                <p>{activity.summary}</p>
                <p>{activity.category}</p>
                <p>{activity.commitment}</p>
                <ul>
                  {activity.skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
                {status ? (
                  <span>{t(locale, STATUS_LABELS[status])}</span>
                ) : (
                  <button type="button">{t(locale, "activities.save")}</button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
