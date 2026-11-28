import { t, type MessageKey } from "@waypoint/shared";
import { categoryLabel } from "../lib/counselor/labels";
import {
  filterActivities,
  type Activity,
  type ActivityTab,
  type SavedStatus,
} from "../lib/activities/view";

const TABS: readonly ActivityTab[] = [
  "all",
  "saved",
  "in_progress",
  "completed",
];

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

const ERROR_KEYS: Record<string, MessageKey> = {
  invalid: "activities.error.invalid",
  already_saved: "activities.error.already_saved",
  failed: "activities.error.failed",
};

export function ActivitiesList({
  locale,
  activities,
  saved,
  tab,
  query,
  action,
  error,
}: {
  locale: "en" | "vi";
  activities: Activity[];
  saved: Record<string, SavedStatus>;
  tab: ActivityTab;
  query: string;
  action?: (activityId: string, formData: FormData) => void | Promise<void>;
  error?: string | null;
}) {
  const counts: Record<ActivityTab, number> = {
    all: activities.length,
    saved: activities.filter((activity) => saved[activity.id] === "saved")
      .length,
    in_progress: activities.filter(
      (activity) => saved[activity.id] === "in_progress",
    ).length,
    completed: activities.filter(
      (activity) => saved[activity.id] === "completed",
    ).length,
  };

  const visible = filterActivities(activities, saved, tab, query);
  const errorKey = error ? ERROR_KEYS[error] : undefined;

  return (
    <div>
      <form method="get" action="/activities" className="search">
        <input type="hidden" name="tab" value={tab} />
        <input
          type="search"
          name="query"
          defaultValue={query}
          aria-label={t(locale, "activities.search")}
          placeholder={t(locale, "activities.search")}
        />
        <button type="submit">{t(locale, "activities.searchButton")}</button>
      </form>
      <nav className="tabs">
        {TABS.map((tabKey) => {
          const params = new URLSearchParams({ tab: tabKey });
          if (query) params.set("query", query);
          return (
            <a
              key={tabKey}
              href={`/activities?${params.toString()}`}
              aria-current={tabKey === tab ? "page" : undefined}
            >
              {t(locale, TAB_LABELS[tabKey])} ({counts[tabKey]})
            </a>
          );
        })}
      </nav>

      {errorKey ? <p role="alert">{t(locale, errorKey)}</p> : null}

      {visible.length === 0 ? (
        <p>{t(locale, "activities.empty")}</p>
      ) : (
        <ul className="cards">
          {visible.map((activity) => {
            const status = saved[activity.id];
            return (
              <li key={activity.id}>
                <p className="title">{activity.title}</p>
                <p className="meta">
                  {activity.isExample && (
                    <span>{t(locale, "activities.example")}</span>
                  )}
                  <span>{categoryLabel(activity.category, locale)}</span>
                  <span>{activity.commitment}</span>
                </p>
                <p>{activity.summary}</p>
                <ul className="chips">
                  {activity.skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
                {status ? (
                  <>
                    <p className="status">{t(locale, STATUS_LABELS[status])}</p>
                    <form action={action?.bind(null, activity.id)}>
                      <input type="hidden" name="kind" value="status" />
                      <select
                        name="status"
                        defaultValue={status}
                        aria-label={t(locale, "activities.changeStatus")}
                      >
                        {(
                          Object.keys(
                            STATUS_LABELS,
                          ) as (keyof typeof STATUS_LABELS)[]
                        ).map((value) => (
                          <option key={value} value={value}>
                            {t(locale, STATUS_LABELS[value])}
                          </option>
                        ))}
                      </select>
                      <button type="submit">
                        {t(locale, "activities.changeStatus")}
                      </button>
                    </form>
                    <form action={action?.bind(null, activity.id)}>
                      <input type="hidden" name="kind" value="remove" />
                      <button type="submit">
                        {t(locale, "activities.remove")}
                      </button>
                    </form>
                  </>
                ) : (
                  <form action={action?.bind(null, activity.id)}>
                    <input type="hidden" name="kind" value="save" />
                    <button type="submit">
                      {t(locale, "activities.save")}
                    </button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
