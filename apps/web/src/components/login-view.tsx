import { t, type MessageKey } from "@waypoint/shared";

const ERROR_KEYS: Record<string, MessageKey> = {
  invalid: "login.error.invalid",
  credentials: "login.error.credentials",
  oauth_failed: "login.error.oauth_failed",
  callback: "login.error.callback",
};

export function LoginView({
  locale,
  error,
  next,
  passwordAction,
}: {
  locale: "en" | "vi";
  error?: string;
  next?: string;
  passwordAction?: (formData: FormData) => void | Promise<void>;
}) {
  const errorKey = error ? ERROR_KEYS[error] : undefined;

  return (
    <main lang={locale}>
      <h1>{t(locale, "login.title")}</h1>
      {errorKey ? <p role="alert">{t(locale, errorKey)}</p> : null}

      <form action="/login/google" method="post">
        {next ? <input type="hidden" name="next" value={next} /> : null}
        <button type="submit">{t(locale, "login.google")}</button>
      </form>

      <p>{t(locale, "login.or")}</p>

      <form action={passwordAction}>
        {next ? <input type="hidden" name="next" value={next} /> : null}
        <label htmlFor="email">{t(locale, "login.email")}</label>
        <input id="email" name="email" type="email" autoComplete="email" />
        <label htmlFor="password">{t(locale, "login.password")}</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
        />
        <button type="submit">{t(locale, "login.submit")}</button>
      </form>

      <p>{t(locale, "login.firstSignIn")}</p>

      <nav>
        <a href="/terms">{t(locale, "footer.terms")}</a>
        <a href="/privacy">{t(locale, "footer.privacy")}</a>
      </nav>
    </main>
  );
}
