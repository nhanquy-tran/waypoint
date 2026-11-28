import { QUESTIONS, t, type MessageKey, type Question } from "@waypoint/shared";
import { encodeDraft, type Draft } from "../lib/quiz/draft";
import { type ChatMessage } from "../lib/quiz-chat/client";
import { QuizChatPanel } from "./quiz-chat-panel";

export type QuizViewProps = {
  locale: "en" | "vi";
  step: number | "review";
  answers: Draft;
  chat: { messages: ChatMessage[] };
  error?: string | null;
};

const ERROR_KEYS: Record<string, MessageKey> = {
  invalid: "quiz.error.invalid",
  save_failed: "quiz.error.save_failed",
  map_failed: "quiz.error.map_failed",
};

function answerFor(question: Question, answers: Draft): string[] {
  switch (question.id) {
    case "interests":
      return answers.interests ?? [];
    case "strengths":
      return answers.strengths ?? [];
    case "values":
      return answers.values ?? [];
    case "goals":
      return answers.goals ?? [];
    case "team":
      return answers.team ? [answers.team] : [];
    case "style":
      return answers.style ? [answers.style] : [];
  }
}

function QuestionStep({
  locale,
  step,
  answers,
}: {
  locale: "en" | "vi";
  step: number;
  answers: Draft;
}) {
  const question = QUESTIONS[step];
  const chosen = answerFor(question, answers);
  const backHref = `?step=${step - 1}&draft=${encodeDraft(answers)}`;

  return (
    <section className="quiz-step">
      <p>
        {t(locale, "quiz.progress")} {step + 1}/6
      </p>
      <progress value={step + 1} max={6} aria-hidden="true" />
      <h1>{question.label[locale]}</h1>

      {question.kind === "multi" && (
        <p>
          {t(locale, "quiz.multiHint").replace("{max}", String(question.max))}
        </p>
      )}

      {question.options.map((option) => (
        <label key={option.id}>
          <input
            type={question.kind === "multi" ? "checkbox" : "radio"}
            name="opt"
            value={option.id}
            defaultChecked={chosen.includes(option.id)}
          />
          {option.label[locale]}
        </label>
      ))}

      {question.id === "interests" &&
        chosen.map((id) => {
          const label =
            question.options.find((option) => option.id === id)?.label[
              locale
            ] ?? id;
          const placeholder = t(locale, "quiz.notePlaceholder").replace(
            "{interest}",
            label,
          );
          return (
            <input
              key={id}
              type="text"
              name={`note-${id}`}
              maxLength={200}
              aria-label={placeholder}
              placeholder={placeholder}
              defaultValue={answers.interestNotes?.[id] ?? ""}
            />
          );
        })}

      <p className="actions">
        {step > 0 && <a href={backHref}>{t(locale, "quiz.back")}</a>}
        <button type="submit" name="go" value="next">
          {t(locale, "quiz.next")}
        </button>
      </p>
    </section>
  );
}

function ReviewStep({
  locale,
  answers,
  retry,
}: {
  locale: "en" | "vi";
  answers: Draft;
  retry: boolean;
}) {
  return (
    <section className="quiz-review">
      <h1>{t(locale, "quiz.reviewTitle")}</h1>
      {QUESTIONS.map((question, index) => (
        <section key={question.id}>
          <h2>{question.label[locale]}</h2>
          <a href={`/discover?step=${index}&draft=${encodeDraft(answers)}`}>
            {t(locale, "quiz.edit")}
          </a>
          <ul>
            {answerFor(question, answers).map((id) => {
              const option = question.options.find((o) => o.id === id);
              const note =
                question.id === "interests"
                  ? answers.interestNotes?.[id]
                  : undefined;
              return (
                <li key={id}>
                  {option ? option.label[locale] : ""}
                  {note ? ` — ${note}` : ""}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <button type="submit">
        {t(locale, retry ? "quiz.retry" : "quiz.submit")}
      </button>
    </section>
  );
}

export function QuizView({
  locale,
  step,
  answers,
  chat,
  error,
}: QuizViewProps) {
  const errorKey = error ? ERROR_KEYS[error] : undefined;

  return (
    <div>
      {errorKey ? <p role="alert">{t(locale, errorKey)}</p> : null}
      {typeof step === "number" ? (
        <>
          <QuestionStep locale={locale} step={step} answers={answers} />
          <QuizChatPanel
            locale={locale}
            questionId={QUESTIONS[step].id}
            initialMessages={chat.messages}
          />
        </>
      ) : (
        <>
          <ReviewStep
            locale={locale}
            answers={answers}
            retry={error === "map_failed"}
          />
          <QuizChatPanel
            locale={locale}
            questionId={QUESTIONS[QUESTIONS.length - 1].id}
            initialMessages={chat.messages}
          />
        </>
      )}
    </div>
  );
}
