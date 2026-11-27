import type { MessageKey } from "@waypoint/shared";

export type NavItem = { href: string; key: MessageKey };

const STUDENT_ITEMS: NavItem[] = [
  { href: "/dashboard", key: "nav.dashboard" },
  { href: "/discover", key: "nav.discover" },
  { href: "/career-map", key: "nav.careerMap" },
  { href: "/try", key: "nav.try" },
  { href: "/activities", key: "nav.activities" },
  { href: "/progress", key: "nav.progress" },
  { href: "/linkup", key: "nav.linkup" },
  { href: "/settings", key: "nav.settings" },
];

const STAFF_ITEMS = {
  counselor: { href: "/counselor", key: "nav.counselor" },
  partner: { href: "/partner", key: "nav.partner" },
  admin: { href: "/admin", key: "nav.admin" },
} as const satisfies Record<string, NavItem>;

export function navItems(role: string): NavItem[] {
  const items = [...STUDENT_ITEMS];
  if (role === "counselor" || role === "admin") items.push(STAFF_ITEMS.counselor);
  if (role === "partner" || role === "admin") items.push(STAFF_ITEMS.partner);
  if (role === "admin") items.push(STAFF_ITEMS.admin);
  return items;
}
