import { redirect } from "next/navigation";
import { studentShape, themeShape } from "@waypoint/shared";
import { CareerMapView } from "@/components/career-map-view";
import { loadStudentContext } from "@/lib/app/student-page";

export default async function CareerMapPage() {
  const { repo, locale } = await loadStudentContext();
  const [latest, answers] = await Promise.all([repo.latestMap(), repo.quizAnswers()]);
  if (!latest.ok || latest.value === null) redirect("/discover");

  const interests = answers.ok && answers.value !== null ? answers.value.interests : [];
  const strengths = answers.ok && answers.value !== null ? answers.value.strengths : [];
  const student = studentShape({ strengths, interests });
  const theme = themeShape(latest.value.map.themes.map((entry) => entry.axes));

  return (
    <CareerMapView
      locale={locale}
      map={latest.value.map}
      source={latest.value.source}
      studentShape={student}
      themeShape={theme}
    />
  );
}
