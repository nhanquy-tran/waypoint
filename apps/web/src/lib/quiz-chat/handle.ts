export type Deps = {
  userId(): Promise<string | null>;
  consumeChatQuota(): Promise<number>;
  chat(req: {
    system: string;
    messages: { role: "user" | "assistant"; content: string }[];
  }): Promise<string>;
};

export async function handleQuizChat(
  _deps: Deps,
  _body: unknown,
  _locale: string,
): Promise<{ status: number; body: object }> {
  throw new Error("not implemented");
}
