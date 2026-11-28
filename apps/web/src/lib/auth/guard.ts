export type UserRole = "student" | "counselor" | "partner" | "admin";
export type GuardUser = { role: UserRole };
export type GuardDecision = { action: "allow" } | { action: "redirect"; to: string };

type StaffArea = "counselor" | "partner" | "admin";

const PUBLIC_EXACT = new Set(["/", "/about", "/privacy", "/terms", "/login"]);
const PUBLIC_PREFIXES = ["/login/", "/auth/", "/api/", "/_next/"];
const APP_PATHS = [
  "/dashboard",
  "/discover",
  "/career-map",
  "/try",
  "/activities",
  "/progress",
  "/linkup",
  "/settings",
];

const STAFF_ROLES: Record<StaffArea, UserRole[]> = {
  counselor: ["counselor", "admin"],
  partner: ["partner", "admin"],
  admin: ["admin"],
};

const STAFF_AREAS: StaffArea[] = ["counselor", "partner", "admin"];

function isUnder(path: string, prefix: string): boolean {
  return path === prefix || path.startsWith(`${prefix}/`);
}

function staffArea(path: string): StaffArea | null {
  for (const area of STAFF_AREAS) {
    if (isUnder(path, `/${area}`)) {
      return area;
    }
  }
  return null;
}

export function isStaffPath(path: string): boolean {
  return staffArea(path) !== null;
}

function isPublicPath(path: string): boolean {
  return (
    PUBLIC_EXACT.has(path) ||
    PUBLIC_PREFIXES.some((prefix) => path.startsWith(prefix)) ||
    path === "/favicon.ico"
  );
}

function isAppPath(path: string): boolean {
  return APP_PATHS.some((prefix) => isUnder(path, prefix));
}

export function guardDecision(path: string, user: GuardUser | null): GuardDecision {
  if (isPublicPath(path)) {
    if (user !== null && path === "/login") {
      return { action: "redirect", to: "/dashboard" };
    }
    return { action: "allow" };
  }

  const area = staffArea(path);
  if (area !== null) {
    if (user === null) {
      return { action: "redirect", to: `/login?next=${encodeURIComponent(path)}` };
    }
    if (!STAFF_ROLES[area].includes(user.role)) {
      return { action: "redirect", to: "/dashboard" };
    }
    return { action: "allow" };
  }

  if (isAppPath(path)) {
    if (user === null) {
      return { action: "redirect", to: `/login?next=${encodeURIComponent(path)}` };
    }
    return { action: "allow" };
  }

  return { action: "allow" };
}

// The header's language link adds ?lang=; on signed-in pages the choice is saved to the profile.
export function languageSwitch(
  path: string,
  search: string,
): { lang: "en" | "vi"; search: string } | null {
  if (isPublicPath(path)) return null;
  const params = new URLSearchParams(search);
  const lang = params.get("lang");
  if (lang !== "en" && lang !== "vi") return null;
  params.delete("lang");
  const rest = params.toString();
  return { lang, search: rest ? `?${rest}` : "" };
}
