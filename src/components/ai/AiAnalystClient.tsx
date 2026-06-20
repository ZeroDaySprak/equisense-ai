"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, Bot } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const EXAMPLES = [
  "Analyze TCS",
  "Compare TCS vs Infosys",
  "Best banking stocks",
  "Undervalued pharma stocks",
  "Generate DCF for Reliance",
  "Find high ROE stocks under ₹500",
];

export default function AiAnalystClient() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm your institutional-grade AI equity analyst. I can analyze any stock, compare companies, find undervalued opportunities, generate DCF models, and answer questions across US and India markets. What would you like to explore?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function sendMessage(text?: string) {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    setInput("");
    const updated: Message[] = [...messages, { role: "user", content }];
    setMessages(updated);
    setLoading(true);

    try {
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updated }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Chat failed");
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I couldn't process that request. Please verify your ANTHROPIC_API_KEY is configured in your environment variables.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col bg-bg-primary">
      <Navbar />
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-6">
        <div className="mb-4 flex items-center gap-2">
          <Bot className="h-5 w-5 text-hibiscus-300" />
          <h1 className="text-lg font-bold text-text-primary">AI Analyst</h1>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto pb-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={cn(
                "max-w-[90%] rounded-xl px-4 py-3 text-sm leading-relaxed",
                m.role === "user"
                  ? "ml-auto border border-cherry-700/30 bg-cherry-700/15 text-text-primary"
                  : "border border-bg-border bg-bg-card text-text-secondary"
              )}
            >
              <p className="mb-1 flex items-center gap-1 text-[10px] uppercase tracking-wider text-text-faint">
                {m.role === "assistant" && <Sparkles className="h-2.5 w-2.5" />}
                {m.role === "user" ? "You" : "AI Analyst"}
              </p>
              <p className="whitespace-pre-wrap">{m.content}</p>
            </div>
          ))}
          {loading && (
            <div className="max-w-[90%] rounded-xl border border-bg-border bg-bg-card px-4 py-3">
              <span className="inline-flex gap-1">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-hibiscus-300" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-hibiscus-300 [animation-delay:0.15s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-hibiscus-300 [animation-delay:0.3s]" />
              </span>
            </div>
          )}
        </div>

        {/* Examples */}
        {messages.length <= 1 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                onClick={() => sendMessage(ex)}
                className="rounded-lg border border-bg-border bg-bg-card px-3 py-1.5 text-xs text-text-secondary hover:border-cherry-700 hover:text-hibiscus-200"
              >
                {ex}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="flex items-center gap-2 rounded-xl border border-bg-border bg-bg-card p-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Ask anything about any stock..."
            className="flex-1 bg-transparent px-2 py-2 text-sm text-text-primary placeholder:text-text-faint focus:outline-none"
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            className="btn-primary flex items-center justify-center p-2.5 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
      <Footer />
    </main>
  );
}
