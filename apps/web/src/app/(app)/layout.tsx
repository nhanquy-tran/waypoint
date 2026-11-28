import { headers } from "next/headers";
import type { ReactNode } from "react";
import { t } from "@waypoint/shared";
import { AppNav } from "@/components/app-nav";
import { loadStudentContext } from "@/lib/app/student-page";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const { name, locale, role } = await loadStudentContext();
  const headerList = await headers();
  const currentPath = headerList.get("x-pathname") ?? "";
  const saved = headerList.get("x-saved") === "1";

  return (
    <>
      <header>
        <AppNav
          locale={locale}
          role={role}
          name={name}
          currentPath={currentPath}
        />
      </header>
      <main>
        {saved && (
          <p role="status" className="toast">
            {t(locale, "common.saved")}
          </p>
        )}
        {children}
      </main>
    </>
  );
}
