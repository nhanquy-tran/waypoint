"use client";

import { useState, type KeyboardEvent } from "react";
import { t } from "@waypoint/shared";
import {
  applyChatResponse,
  buildChatRequest,
  type ChatMessage,
  type ChatNotice,
  type ChatState,
} from "../lib/quiz-chat/client";

const NOTICE_KEYS: Record<Exclude<ChatNotice, null>, "quiz.chat.quota" | "quiz.chat.error" | "quiz.chat.fallback"> = {
  quota: "quiz.chat.quota",
  error: "quiz.chat.error",
  fallback: "quiz.chat.fallback",
};

export function QuizChatPanel({
  locale,
  questionId,
  initialMessages = [],
}: {
  locale: "en" | "vi";
  questionId: string;
  initialMessages?: ChatMessage[];
}) {
  const [state, setState] = useState<ChatState>({
    questionId,
    messages: initialMessages,
    sending: false,
    notice: null,
  });
  const [draft, setDraft] = useState("");

  // Not a <form>: the panel sits inside the quiz step form, and nested forms are invalid HTML (#160 review).
  async function send() {
    const request = buildChatRequest(state, draft);
    if (request === null) return;
    setState(request.next);
    setDraft("");
    try {
      const response = await fetch("/api/quiz-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request.body),
      });
      const body: unknown = await response.json().catch(() => undefined);
      setState((current) => applyChatResponse(current, response.status, body));
    } catch {
      setState((current) => applyChatResponse(current, 0, undefined));
    }
  }

  return (
    <section>
      {state.messages.map((message, index) => (
        <p key={`${index}-${message.role}-${message.text}`}>{message.text}</p>
      ))}
      <div role="group">
        <input
          name="message"
          maxLength={1000}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
            if (event.key === "Enter") {
              event.preventDefault();
              void send();
            }
          }}
          disabled={state.sending}
        />
        <button type="button" onClick={() => void send()} disabled={state.sending}>
          {t(locale, "quiz.chat.send")}
        </button>
      </div>
      {state.notice !== null && <p>{t(locale, NOTICE_KEYS[state.notice])}</p>}
      <p>{t(locale, "quiz.chatPrivacy")}</p>
    </section>
  );
}
