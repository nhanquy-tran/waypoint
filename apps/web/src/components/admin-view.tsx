import { t, type MessageKey } from "@waypoint/shared";

export type AdminRole = "student" | "counselor" | "partner" | "admin";

export type AdminOverview = {
  usersByRole: Record<AdminRole, number>;
  quizzes: number;
  maps: { total: number; today: number; week: number };
  connections: number;
  pendingRequests: number;
  aiUsesToday: number;
};

export type AdminUser = {
  id: string;
  displayName: string;
  email: string;
  role: AdminRole;
};

export type AdminViewProps = {
  locale: "en" | "vi";
  overview: AdminOverview;
  users: AdminUser[];
  query: string;
  roleFilter: AdminRole | "all";
  error?: string | null;
  action?: (formData: FormData) => void | Promise<void>;
};

const ROLES: AdminRole[] = ["student", "counselor", "partner", "admin"];

const ROLE_LABELS: Record<AdminRole, MessageKey> = {
  student: "admin.role.student",
  counselor: "admin.role.counselor",
  partner: "admin.role.partner",
  admin: "admin.role.admin",
};

export function AdminView({ locale, overview, users, query, roleFilter, error, action }: AdminViewProps) {
  const trimmed = query.trim();
  const needle = trimmed.toLowerCase();
  const visible = users.filter(
    (user) =>
      (roleFilter === "all" || user.role === roleFilter) &&
      (needle === "" ||
        user.displayName.toLowerCase().includes(needle) ||
        user.email.toLowerCase().includes(needle)),
  );

  return (
    <div>
      <h1>{t(locale, "nav.admin")}</h1>

      {error ? <p role="alert">{t(locale, "admin.error.failed")}</p> : null}

      <section>
        <h2>{t(locale, "admin.overview")}</h2>
        <ul>
          <li>
            {t(locale, "admin.usersByRole")}:{" "}
            {ROLES.map(
              (role) => `${t(locale, ROLE_LABELS[role])} ${overview.usersByRole[role]}`,
            ).join(", ")}
          </li>
          <li>
            {t(locale, "admin.quizzes")}: {overview.quizzes}
          </li>
          <li>
            {t(locale, "admin.maps")}: {t(locale, "admin.mapsTotal")} {overview.maps.total},{" "}
            {t(locale, "admin.mapsToday")} {overview.maps.today},{" "}
            {t(locale, "admin.mapsWeek")} {overview.maps.week}
          </li>
          <li>
            {t(locale, "admin.connections")}: {overview.connections}
          </li>
          <li>
            {t(locale, "admin.pendingRequests")}: {overview.pendingRequests}
          </li>
          <li>
            {t(locale, "admin.aiUsesToday")}: {overview.aiUsesToday}
          </li>
        </ul>
      </section>

      <form method="get">
        <label>
          {t(locale, "admin.role")}
          <select name="roleFilter" defaultValue={roleFilter}>
            <option value="all">{t(locale, "admin.allRoles")}</option>
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {t(locale, ROLE_LABELS[role])}
              </option>
            ))}
          </select>
        </label>
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder={t(locale, "admin.search")}
        />
        <button type="submit">{t(locale, "admin.filter")}</button>
      </form>

      <section>
        <h2>{t(locale, "admin.users")}</h2>
        {visible.length === 0 ? (
          <p>{t(locale, "admin.noUsers")}</p>
        ) : (
          <ul>
            {visible.map((user) => (
              <li key={user.id}>
                <span>{user.displayName}</span>
                <span>{user.email}</span>
                <span>{t(locale, ROLE_LABELS[user.role])}</span>
                <form method="post" action={action}>
                  <input type="hidden" name="userId" value={user.id} />
                  <select name="role" defaultValue={user.role}>
                    {ROLES.map((role) => (
                      <option key={role} value={role}>
                        {t(locale, ROLE_LABELS[role])}
                      </option>
                    ))}
                  </select>
                  <button type="submit">{t(locale, "admin.changeRole")}</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
