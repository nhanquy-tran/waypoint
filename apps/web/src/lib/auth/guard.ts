export function guardDecision(
  path: string,
  user: { role: "student" | "counselor" | "partner" | "admin" } | null,
): { action: "allow" } | { action: "redirect"; to: string } {
  throw new Error("not implemented");
}
