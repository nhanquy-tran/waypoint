export function LoginView({
  locale,
  error,
}: {
  locale: "en" | "vi";
  error?: string;
}): never {
  void locale;
  void error;
  throw new Error("not implemented");
}
