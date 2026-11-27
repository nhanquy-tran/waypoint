import { redirect } from "next/navigation";
import {
  AdminView,
  type AdminOverview,
  type AdminRole,
  type AdminUser,
} from "@/components/admin-view";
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
type ProfileRow = {
  id: string;
  display_name: string;
  email: string;
  role: AdminRole;
};

async function saveRole(formData: FormData) {
  "use server";
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/login");

  await roleChangeAction(asStudentRepoClient(client), formData);
  redirect("/admin");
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

  const [overviewRes, profilesRes] = await Promise.all([
    repo.rpc("admin_overview"),
    // Bounded read; the full admin user list comes with admin_list_users (#149).
    client.from("profiles").select().limit(200),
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

  const users: AdminUser[] = ((profilesRes.data ?? []) as ProfileRow[]).map((row) => ({
    id: row.id,
    displayName: row.display_name,
    email: row.email,
    role: row.role,
  }));

  return (
    <AdminView
      locale={locale}
      overview={overview}
      users={users}
      query={query}
      roleFilter={roleFilter}
      action={saveRole}
    />
  );
}
