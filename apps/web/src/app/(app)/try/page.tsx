import { TasterList } from "@/components/taster-list";
import { loadStudentContext } from "@/lib/app/student-page";

export default async function TryPage() {
  const { locale } = await loadStudentContext();
  return <TasterList locale={locale} />;
}
