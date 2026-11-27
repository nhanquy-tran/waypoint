import { TasterView } from "@/components/taster-view";
import { loadStudentContext } from "@/lib/app/student-page";

export default async function TryTasterPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { locale } = await loadStudentContext();
  const { id } = await params;
  return <TasterView locale={locale} id={id} />;
}
