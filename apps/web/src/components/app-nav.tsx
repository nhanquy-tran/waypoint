import { t } from "@waypoint/shared";
import { navItems } from "../lib/nav";

export function AppNav({
  locale,
  role,
  name,
  currentPath,
}: {
  locale: "en" | "vi";
  role: string;
  name: string;
  currentPath: string;
}) {
  const items = navItems(role);
  const otherLocale = locale === "vi" ? "en" : "vi";

  return (
    <nav>
      {name !== "" && <p>{name}</p>}
      <ul>
        {items.map((item) => {
          const current =
            item.href === currentPath || currentPath.startsWith(`${item.href}/`);
          return (
            <li key={item.href}>
              <a href={item.href} aria-current={current ? "page" : undefined}>
                {t(locale, item.key)}
              </a>
            </li>
          );
        })}
      </ul>
      <a href={`?lang=${otherLocale}`}>{t(locale, "nav.language")}</a>
      <form action="/auth/signout" method="post">
        <button type="submit">{t(locale, "nav.signOut")}</button>
      </form>
    </nav>
  );
}
