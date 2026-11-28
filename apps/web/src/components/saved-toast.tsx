"use client";

import { useSearchParams } from "next/navigation";

// A client component, because the shared layout does not re-render after a form action redirects.
export function SavedToast({ label }: { label: string }) {
  const params = useSearchParams();
  if (params.get("ok") !== "1") return null;
  return (
    <p role="status" className="toast">
      {label}
    </p>
  );
}
