import { t } from "@waypoint/shared";

export type MonitoringUsage = {
  day: string;
  chats: number;
  maps: number;
  students: number;
};

export type MonitoringError = {
  source: string;
  message: string;
  count: number;
  lastSeen: string;
};

export type MonitoringViewProps = {
  locale: "en" | "vi";
  usage: MonitoringUsage[];
  errors: MonitoringError[];
};

// `day` is a `date` serialised as YYYY-MM-DD; show dd/mm.
function dayShort(day: string): string {
  return `${day.slice(8, 10)}/${day.slice(5, 7)}`;
}

export function MonitoringView({ locale, usage, errors }: MonitoringViewProps) {
  const totals = usage.reduce(
    (acc, row) => ({
      chats: acc.chats + row.chats,
      maps: acc.maps + row.maps,
      students: acc.students + row.students,
    }),
    { chats: 0, maps: 0, students: 0 },
  );

  return (
    <div>
      <h1>{t(locale, "monitoring.title")}</h1>

      <section>
        <h2>{t(locale, "monitoring.aiUse")}</h2>
        <table>
          <thead>
            <tr>
              <th>{t(locale, "monitoring.day")}</th>
              <th>{t(locale, "monitoring.chats")}</th>
              <th>{t(locale, "monitoring.maps")}</th>
              <th>{t(locale, "monitoring.students")}</th>
            </tr>
          </thead>
          <tbody>
            {usage.map((row) => (
              <tr key={row.day}>
                <td>{dayShort(row.day)}</td>
                <td>{row.chats}</td>
                <td>{row.maps}</td>
                <td>{row.students}</td>
              </tr>
            ))}
            <tr>
              <td>{t(locale, "monitoring.total")}</td>
              <td>{totals.chats}</td>
              <td>{totals.maps}</td>
              <td>{totals.students}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section>
        <h2>{t(locale, "monitoring.errors")}</h2>
        {errors.length === 0 ? (
          <p>{t(locale, "monitoring.noErrors")}</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>{t(locale, "monitoring.source")}</th>
                <th>{t(locale, "monitoring.message")}</th>
                <th>{t(locale, "monitoring.count")}</th>
                <th>{t(locale, "monitoring.lastSeen")}</th>
              </tr>
            </thead>
            <tbody>
              {errors.map((error) => (
                <tr key={`${error.source}:${error.message}`}>
                  <td>{error.source}</td>
                  <td>{error.message}</td>
                  <td>{error.count}</td>
                  <td>{error.lastSeen}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
