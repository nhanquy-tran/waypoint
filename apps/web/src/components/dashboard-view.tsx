import {
  ACHIEVEMENTS,
  STEPS,
  gettingStarted,
  t,
  unlockedAchievements,
  type GettingStartedState,
  type StepId,
} from "@waypoint/shared";

export type DashboardCounts = {
  quizzes: number;
  mapsViewed: number;
  saved: number;
  completed: number;
  reflections: number;
  connections: number;
};

const NEXT_HREF: Partial<Record<StepId, string>> = {
  profile: "/settings",
  quiz: "/discover",
  "career-map": "/career-map",
  "save-activity": "/activities",
};

const QUICK_ACTIONS = [
  { href: "/discover", key: "nav.discover" },
  { href: "/career-map", key: "nav.careerMap" },
  { href: "/activities", key: "nav.activities" },
  { href: "/linkup", key: "nav.linkup" },
] as const;

function achievementName(id: string, locale: "en" | "vi"): string {
  return ACHIEVEMENTS.find((achievement) => achievement.id === id)?.name[locale] ?? "";
}

export function DashboardView({
  locale,
  name,
  state,
  counts,
}: {
  locale: "en" | "vi";
  name: string;
  state: GettingStartedState;
  counts: DashboardCounts;
}) {
  const firstName = name.trim().split(/\s+/)[0];
  const progress = gettingStarted(state);
  const unlocked = unlockedAchievements(counts);
  const recent = unlocked.slice(-3).reverse();
  const nextStep = progress.next
    ? STEPS.find((step) => step.id === progress.next)
    : undefined;
  const nextHref = progress.next ? NEXT_HREF[progress.next] : undefined;

  return (
    <div className="dashboard">
      <h1>
        {firstName
          ? `${t(locale, "dashboard.greeting")} ${firstName}`
          : t(locale, "dashboard.greetingNoName")}
      </h1>

      {!state.profileComplete && (
        <p>
          <a href="/settings">{t(locale, "dashboard.profileNotice")}</a>
        </p>
      )}

      <section className="card">
        <h2>{t(locale, "dashboard.gettingStarted")}</h2>
        <p>
          {progress.doneCount}/{progress.total}
        </p>
        <progress value={progress.doneCount} max={progress.total} aria-hidden="true" />
        {nextStep &&
          (nextHref ? (
            <a href={nextHref}>{nextStep.label[locale]}</a>
          ) : (
            <span>{nextStep.label[locale]}</span>
          ))}
      </section>

      <section className="card">
        <h2>{t(locale, "dashboard.quickActions")}</h2>
        <ul className="pill-links">
          {QUICK_ACTIONS.map((action) => (
            <li key={action.href}>
              <a href={action.href}>{t(locale, action.key)}</a>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2>{t(locale, "dashboard.stats")}</h2>
        <ul className="stats">
          <li>
            {t(locale, "dashboard.stat.quizzes")}: {counts.quizzes}
          </li>
          <li>
            {t(locale, "dashboard.stat.saved")}: {counts.saved}
          </li>
          <li>
            {t(locale, "dashboard.stat.connections")}: {counts.connections}
          </li>
          <li>
            {t(locale, "dashboard.stat.achievements")}: {unlocked.length}
          </li>
        </ul>
      </section>

      <section className="card">
        <h2>{t(locale, "dashboard.recentAchievements")}</h2>
        {recent.length === 0 ? (
          <p>{t(locale, "dashboard.noAchievements")}</p>
        ) : (
          <ul className="chips">
            {recent.map((id) => (
              <li key={id}>{achievementName(id, locale)}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
