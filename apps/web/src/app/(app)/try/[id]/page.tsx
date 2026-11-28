import { TASTERS } from "@waypoint/shared";
import { TasterView } from "@/components/taster-view";
import { loadStudentContext } from "@/lib/app/student-page";
import { tasterAnswersFromParams } from "@/lib/tasters/answers";

export default async function TryTasterPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await loadStudentContext();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const taster = TASTERS.find((item) => item.id === id);
  const { answers, checked } = taster
    ? tasterAnswersFromParams(taster, query)
    : { answers: {}, checked: false };
  return <TasterView locale={locale} id={id} answers={answers} checked={checked} />;
}
