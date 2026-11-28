import { ACHIEVEMENTS, t, unlockedAchievements, type MessageKey } from "@waypoint/shared";
import { dailyPrompt } from "../lib/progress/prompt";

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
  action?: (formData: FormData) => void | Promise<void>;
  error?: string | null;
};

const ERROR_KEYS: Record<string, MessageKey> = {
  invalid: "progress.error.invalid",
};

const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000;

function formatVietnamDate(iso: string): string {
  const local = new Date(new Date(iso).getTime() + VIETNAM_OFFSET_MS);
  const day = String(local.getUTCDate()).padStart(2, "0");
  const month = String(local.getUTCMonth() + 1).padStart(2, "0");
  return `${day}/${month}/${local.getUTCFullYear()}`;
}

function achievementName(id: string, locale: "en" | "vi"): string {
  return ACHIEVEMENTS.find((achievement) => achievement.id === id)?.name[locale] ?? "";
}

export function ProgressView({
  locale,
  completionPercent,
  counts,
  reflections,
  counselorNote,
  today,
  action,
  error,
}: ProgressViewProps) {
  const completion = Math.min(100, Math.max(0, Math.round(completionPercent)));
  const unlocked = unlockedAchievements(counts);
  const errorKey = error ? (ERROR_KEYS[error] ?? "progress.error.failed") : undefined;

  return (
    <div className="progress-page">
      <h1>{t(locale, "progress.title")}</h1>

      {errorKey ? <p role="alert">{t(locale, errorKey)}</p> : null}

      <section className="card">
        <p>
          {t(locale, "progress.completion")}: {completion}%
        </p>
        <progress value={completion} max={100} aria-hidden="true" />
        <ul className="stats">
          <li>
            {t(locale, "progress.counts.reflections")}: {counts.reflections}
          </li>
          <li>
            {t(locale, "progress.counts.achievements")}: {unlocked.length}
          </li>
          <li>
            {t(locale, "progress.counts.completed")}: {counts.completed}
          </li>
        </ul>
      </section>

      <section className="card">
        <h2>{t(locale, "progress.counselorTitle")}</h2>
        {counselorNote ? (
          <>
            <p>
              {t(
                locale,
                counselorNote.status === "reviewed"
                  ? "progress.reviewed"
                  : "progress.needsDiscussion",
              )}
            </p>
            <p>{counselorNote.note}</p>
          </>
        ) : (
          <p>{t(locale, "progress.noNote")}</p>
        )}
      </section>

      <section className="card">
        <h2>{t(locale, "progress.writeTitle")}</h2>
        <form action={action}>
          <textarea
            name="body"
            aria-label={t(locale, "progress.writeTitle")}
            maxLength={2000}
            placeholder={dailyPrompt(today, locale)}
          />
          <button type="submit">{t(locale, "progress.save")}</button>
        </form>
        <p>{t(locale, "progress.private")}</p>
      </section>

      <section className="card">
        <h2>{t(locale, "progress.reflectionsTitle")}</h2>
        {reflections.length === 0 ? (
          <p>{t(locale, "progress.noReflections")}</p>
        ) : (
          <ul>
            {reflections.map((reflection) => (
              <li key={`${reflection.createdAt}-${reflection.body}`}>
                <span>{formatVietnamDate(reflection.createdAt)}</span>
                <span>{reflection.body}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {unlocked.length > 0 && (
        <section className="card">
          <h2>{t(locale, "progress.achievementsTitle")}</h2>
          <ul className="chips">
            {unlocked.map((id) => (
              <li key={id}>{achievementName(id, locale)}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
