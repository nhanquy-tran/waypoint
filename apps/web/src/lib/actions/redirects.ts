import type { ActionResult } from "./student";

const SAFE_CODE = /^[a-z_]{1,40}$/;

export function resultRedirect(page: string, result: ActionResult): string {
  const target = page.startsWith("/") ? page : "/dashboard";
  if (result.ok) {
    return result.redirect ?? `${target}?ok=1`;
  }

  const params = new URLSearchParams();
  params.set("error", result.error);
  for (const [field, code] of Object.entries(result.fieldErrors ?? {}).sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    params.set(`field_${field}`, code);
  }
  return `${target}?${params.toString()}`;
}

export function readFlash(
  searchParams: Record<string, string | string[] | undefined>,
): { ok: boolean; error: string | null; fieldErrors: Record<string, string> } {
  const first = (value: string | string[] | undefined): string | undefined =>
    Array.isArray(value) ? value[0] : value;

  const ok = first(searchParams.ok) === "1";

  const errorValue = first(searchParams.error);
  const error = typeof errorValue === "string" && SAFE_CODE.test(errorValue) ? errorValue : null;

  const fieldErrors: Record<string, string> = {};
  for (const [key, value] of Object.entries(searchParams)) {
    if (!key.startsWith("field_")) continue;
    const code = first(value);
    if (typeof code === "string" && SAFE_CODE.test(code)) {
      fieldErrors[key.slice("field_".length)] = code;
    }
  }

  return { ok, error, fieldErrors };
}
