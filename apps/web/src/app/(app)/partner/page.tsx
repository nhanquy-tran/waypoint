import { redirect } from "next/navigation";
import {
  PartnerView,
  type PartnerActivityStat,
  type PartnerOrganisation,
} from "@/components/partner-view";
import { readFlash, resultRedirect } from "@/lib/actions/redirects";
import { organisationAction, partnerActivityAction } from "@/lib/actions/staff";
import { loadStudentContext } from "@/lib/app/student-page";
import { asStudentRepoClient } from "@/lib/supabase/repo-client";
import { createClient } from "@/lib/supabase/server";

type OrganisationRow = {
  id: string;
  name: string;
  logo_emoji: string;
  blurb: string;
  contact_email: string;
  website: string;
};
type ActivityStatRow = {
  activity_id: string;
  title: string;
  saved: number | string;
  completed: number | string;
  students: number | string;
};

async function saveOrganisation(formData: FormData) {
  "use server";
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/login");

  const result = await organisationAction(asStudentRepoClient(client), user.id, formData);
  redirect(resultRedirect("/partner", result));
}

async function saveActivity(formData: FormData) {
  "use server";
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/login");

  const result = await partnerActivityAction(asStudentRepoClient(client), formData);
  redirect(resultRedirect("/partner", result));
}

export default async function PartnerPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale, userId } = await loadStudentContext();
  const client = await createClient();
  const repo = asStudentRepoClient(client);

  const [orgRes, statsRes] = await Promise.all([
    repo.from("organisations").select().eq("owner_id", userId).maybeSingle(),
    repo.rpc("partner_activity_stats"),
  ]);

  const orgRow = orgRes.data as OrganisationRow | null;
  const organisation: PartnerOrganisation | null = orgRow
    ? {
        id: orgRow.id,
        name: orgRow.name,
        logoEmoji: orgRow.logo_emoji,
        blurb: orgRow.blurb,
        contactEmail: orgRow.contact_email,
        website: orgRow.website,
      }
    : null;

  const stats: PartnerActivityStat[] = ((statsRes.data ?? []) as ActivityStatRow[]).map(
    (row) => ({
      activityId: row.activity_id,
      title: row.title,
      saved: Number(row.saved),
      completed: Number(row.completed),
      students: Number(row.students),
    }),
  );

  const flash = readFlash(await searchParams);

  return (
    <PartnerView
      locale={locale}
      organisation={organisation}
      stats={stats}
      error={flash.error}
      action={saveOrganisation}
      addActivityAction={saveActivity}
    />
  );
}
