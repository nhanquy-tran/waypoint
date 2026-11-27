import type { ActionResult } from "./student";

export function resultRedirect(page: string, result: ActionResult): string {
  void page;
  void result;
  throw new Error("not implemented");
}

export function readFlash(
  searchParams: Record<string, string | string[] | undefined>,
): { ok: boolean; error: string | null; fieldErrors: Record<string, string> } {
  void searchParams;
  throw new Error("not implemented");
}
