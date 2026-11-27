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
};

export function AdminView(props: AdminViewProps) {
  throw new Error(`AdminView not implemented (${props.roleFilter})`);
}
