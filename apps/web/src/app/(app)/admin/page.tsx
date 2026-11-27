import { redirect } from "next/navigation";
import {
  AdminView,
  type AdminOverview,
  type AdminRole,
  type AdminUser,
} from "@/components/admin-view";
import { readFlash, resultRedirect } from "@/lib/actions/redirects";
import { roleChangeAction } from "@/lib/actions/staff";
import { loadStudentContext } from "@/lib/app/student-page";
import { asStudentRepoClient } from "@/lib/supabase/repo-client";
import { createClient } from "@/lib/supabase/server";

type AdminOverviewRow = {
  usersByRole: Record<AdminRole, number>;
  quizzes: number;
  maps: { total: number; today: number; week: number };
  connections: number;
  pendingRequests: number;
  aiUsesToday: number;
};
type AdminListRow = {
  id: string;
  display_name: string;
  email: string;
  role: AdminRole;
  campus: string | null;
};

async function saveRole(formData: FormData) {
  "use server";
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/login");

  const result = await roleChangeAction(asStudentRepoClient(client), formData);
  redirect(resultRedirect("/admin", result));
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; roleFilter?: string | string[] }>;
}) {
  const { locale } = await loadStudentContext();
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : "";
  const roleParam = typeof params.roleFilter === "string" ? params.roleFilter : "all";
  const roleFilter: AdminRole | "all" =
    roleParam === "student" ||
    roleParam === "counselor" ||
    roleParam === "partner" ||
    roleParam === "admin"
      ? roleParam
      : "all";

  const client = await createClient();
  const repo = asStudentRepoClient(client);

  // admin_list_users is the admin read path: RLS only exposes each user's own row.
  const roleArg = roleFilter === "all" ? {} : { p_role: roleFilter };
  const [overviewRes, usersRes] = await Promise.all([
    repo.rpc("admin_overview"),
    repo.rpc("admin_list_users", { p_query: query, ...roleArg }),
  ]);

  const overviewRow = overviewRes.data as AdminOverviewRow | null;
  const overview: AdminOverview = overviewRow ?? {
    usersByRole: { student: 0, counselor: 0, partner: 0, admin: 0 },
    quizzes: 0,
    maps: { total: 0, today: 0, week: 0 },
    connections: 0,
    pendingRequests: 0,
    aiUsesToday: 0,
  };

  const users: AdminUser[] = ((usersRes.data ?? []) as AdminListRow[]).map((row) => ({
    id: row.id,
    displayName: row.display_name,
    email: row.email,
    role: row.role,
  }));

  const flash = readFlash(params);

  return (
    <AdminView
      locale={locale}
      overview={overview}
      users={users}
      query={query}
      roleFilter={roleFilter}
      error={flash.error}
      action={saveRole}
    />
  );
}
