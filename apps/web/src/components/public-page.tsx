export function PublicPage({
  locale,
  page,
}: {
  locale: string;
  page: "about" | "privacy" | "terms";
}) {
  throw new Error(`PublicPage not implemented (${locale}/${page})`);
}
