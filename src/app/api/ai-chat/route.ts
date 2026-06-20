import { NextRequest, NextResponse } from "next/server";
import { chatWithAnalyst, type ChatMessage } from "@/lib/anthropic";

export async function POST(req: NextRequest) {
  try {
    const { messages, context } = (await req.json()) as {
      messages: ChatMessage[];
      context?: string;
    };

    if (!messages || messages.length === 0) {
      return NextResponse.json({ error: "Messages are required" }, { status: 400 });
    }

    const reply = await chatWithAnalyst(messages, context);
    return NextResponse.json({ reply });
  } catch (error) {
    console.error("AI chat error:", error);
    const message = error instanceof Error ? error.message : "AI chat failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
