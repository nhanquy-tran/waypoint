import { NextResponse } from "next/server";
import { createAnthropicCaller } from "@/lib/ai/claude";
import { handleQuizChat } from "@/lib/quiz-chat/handle";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let locale = "en";
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("language")
      .eq("id", user.id)
      .single();
    if (profile?.language === "vi") {
      locale = "vi";
    }
  }

  const result = await handleQuizChat(
    {
      userId: async () => user?.id ?? null,
      consumeChatQuota: async () => {
        const { data, error } = await supabase.rpc("consume_ai_quota", {
          p_kind: "chat",
        });
        if (error) throw new Error(error.message);
        return data as number;
      },
      chat: async (req) => createAnthropicCaller().chat(req),
    },
    body,
    locale,
  );

  return NextResponse.json(result.body, { status: result.status });
}
