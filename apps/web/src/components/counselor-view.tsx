import { t, type MessageKey } from "@waypoint/shared";
import { filterStudents, type Student } from "../lib/counselor/students";

const GRADES = [6, 7, 8, 9, 10, 11, 12] as const;

const REVIEW_LABELS: Record<NonNullable<Student["review"]>, MessageKey> = {
  reviewed: "counselor.reviewed",
  needs_discussion: "counselor.needsDiscussion",
};

const SAVED_STATUS_LABELS: Record<string, MessageKey> = {
  saved: "activities.status.saved",
  in_progress: "activities.status.inProgress",
  completed: "activities.status.completed",
};

function mapStatusLabel(locale: "en" | "vi", student: Student): string {
  if (!student.hasMap) return t(locale, "counselor.noMap");
  return student.review
    ? t(locale, REVIEW_LABELS[student.review])
    : t(locale, "counselor.unreviewed");
}

function savedStatusLabel(locale: "en" | "vi", status: string): string {
  const key = SAVED_STATUS_LABELS[status];
  return key ? t(locale, key) : status;
}

export function CounselorView({
  locale,
  summary,
  students,
  grade,
  query,
}: {
  locale: "en" | "vi";
  summary: {
    students: number;
    withMap: number;
    unreviewed: number;
    needsDiscussion: number;
    topThemes: { id: string; count: number }[];
    topInterests: { id: string; count: number }[];
  };
  students: Student[];
  grade: number | null;
  query: string;
}) {
  const visible = filterStudents(students, grade, query);

  return (
    <div>
      <h1>{t(locale, "nav.counselor")}</h1>

      <section>
        <h2>{t(locale, "counselor.summary")}</h2>
        <ul>
          <li>
            {t(locale, "counselor.students")}: {summary.students}
          </li>
          <li>
            {t(locale, "counselor.withMap")}: {summary.withMap}
          </li>
          <li>
            {t(locale, "counselor.unreviewed")}: {summary.unreviewed}
          </li>
          <li>
            {t(locale, "counselor.needsDiscussion")}: {summary.needsDiscussion}
          </li>
        </ul>

        {summary.topThemes.length > 0 && (
          <div>
            <h3>{t(locale, "counselor.topThemes")}</h3>
            <ul>
              {summary.topThemes.map((theme) => (
                <li key={theme.id}>
                  {theme.id} ({theme.count})
                </li>
              ))}
            </ul>
          </div>
        )}

        {summary.topInterests.length > 0 && (
          <div>
            <h3>{t(locale, "counselor.topInterests")}</h3>
            <ul>
              {summary.topInterests.map((interest) => (
                <li key={interest.id}>
                  {interest.id} ({interest.count})
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <form method="get">
        <label>
          {t(locale, "counselor.grade")}
          <select
            name="grade"
            defaultValue={grade === null ? "" : String(grade)}
          >
            <option value="">{t(locale, "counselor.allGrades")}</option>
            {GRADES.map((g) => (
              <option key={g} value={g}>
                {t(locale, "counselor.grade")} {g}
              </option>
            ))}
          </select>
        </label>
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder={t(locale, "counselor.search")}
        />
        <button type="submit">{t(locale, "counselor.filter")}</button>
      </form>

      {visible.length === 0 ? (
        <p>{t(locale, "counselor.noStudents")}</p>
      ) : (
        <ul>
          {visible.map((student) => (
            <li key={student.id}>
              <a href={`/counselor/students/${student.id}`}>
                {student.displayName}
              </a>
              {student.grade !== null && (
                <span>
                  {t(locale, "counselor.grade")} {student.grade}
                </span>
              )}
              <span>{mapStatusLabel(locale, student)}</span>
              <span>
                {t(locale, "counselor.saved")}: {student.saved}
              </span>
              <span>
                {t(locale, "counselor.completed")}: {student.completed}
              </span>
              {student.themes.length > 0 && (
                <span>{student.themes.join(", ")}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function StudentDetail({
  locale,
  student,
  savedActivities,
  note,
  error,
  action,
}: {
  locale: "en" | "vi";
  student: Student;
  savedActivities: { title: string; status: string }[];
  note: string;
  error?: string | null;
  action?: (formData: FormData) => void | Promise<void>;
}) {
  return (
    <div>
      <h1>{student.displayName}</h1>

      {error ? (
        <p role="alert">
          {t(locale, error === "invalid" ? "counselor.error.invalid" : "counselor.error.failed")}
        </p>
      ) : null}

      <section>
        <h2>{t(locale, "counselor.themes")}</h2>
        <ul>
          {student.themes.map((theme) => (
            <li key={theme}>{theme}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2>{t(locale, "counselor.savedActivities")}</h2>
        <ul>
          {savedActivities.map((activity) => (
            <li key={activity.title}>
              <span>{activity.title}</span>
              <span>{savedStatusLabel(locale, activity.status)}</span>
            </li>
          ))}
        </ul>
      </section>

      <form method="post" action={action}>
        <input type="hidden" name="studentId" value={student.id} />
        <h2>{t(locale, "counselor.review")}</h2>
        <label>
          <input
            type="radio"
            name="status"
            value="reviewed"
            defaultChecked={student.review === "reviewed"}
          />
          {t(locale, "counselor.reviewed")}
        </label>
        <label>
          <input
            type="radio"
            name="status"
            value="needs_discussion"
            defaultChecked={student.review === "needs_discussion"}
          />
          {t(locale, "counselor.needsDiscussion")}
        </label>
        <label>
          {t(locale, "counselor.note")}
          <textarea name="note" maxLength={1000} defaultValue={note} />
        </label>
        <button type="submit">{t(locale, "counselor.save")}</button>
      </form>
    </div>
  );
}
