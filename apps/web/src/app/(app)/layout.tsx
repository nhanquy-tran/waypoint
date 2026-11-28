import { headers } from "next/headers";
import { Suspense, type ReactNode } from "react";
import { t } from "@waypoint/shared";
import { AppNav } from "@/components/app-nav";
import { SavedToast } from "@/components/saved-toast";
import { loadStudentContext } from "@/lib/app/student-page";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const { name, locale, role } = await loadStudentContext();
  const headerList = await headers();
  const currentPath = headerList.get("x-pathname") ?? "";

  return (
    <>
      <header>
        <AppNav locale={locale} role={role} name={name} currentPath={currentPath} />
      </header>
      <main>
        <Suspense fallback={null}>
          <SavedToast label={t(locale, "common.saved")} />
        </Suspense>
        {children}
      </main>
    </>
  );
}
