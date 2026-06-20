"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface AiChatTabProps {
  ticker: string;
  companyName?: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function AiChatTab({ ticker, companyName }: AiChatTabProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: `Hi! I'm your AI analyst for ${companyName ?? ticker} (${ticker}). Ask me anything — valuation, competitive position, financial health, or recent developments.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function sendMessage() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    const updated: Message[] = [...messages, { role: "user", content: text }];
    setMessages(updated);
    setLoading(true);

    try {
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updated.filter((m) => m.role === "user" || m.role === "assistant"),
          context: `The user is asking about ${ticker} (${companyName ?? ticker}).`,
        }),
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
            "I couldn't process that request. Please verify your Anthropic API key is configured correctly.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const suggestions = [
    `Analyze ${ticker}'s valuation`,
    `What's the competitive moat?`,
    `Key risks for ${ticker}`,
    `Generate a DCF estimate`,
  ];

  return (
    <div className="card flex h-[600px] flex-col p-0">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-bg-border px-4 py-3">
        <Sparkles className="h-4 w-4 text-hibiscus-300" />
        <span className="text-sm font-semibold text-text-primary">
          AI Analyst — {ticker}
        </span>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((m, i) => (
          <div
            key={i}
            className={cn(
              "max-w-[85%] rounded-lg px-3 py-2 text-sm leading-relaxed",
              m.role === "user"
                ? "ml-auto bg-cherry-700/20 border border-cherry-700/30 text-text-primary"
                : "bg-bg-tertiary border border-bg-border text-text-secondary"
            )}
          >
            <p className="mb-1 text-[10px] uppercase tracking-wider text-text-faint">
              {m.role === "user" ? "You" : "AI Analyst"}
            </p>
            <p className="whitespace-pre-wrap">{m.content}</p>
          </div>
        ))}
        {loading && (
          <div className="max-w-[85%] rounded-lg border border-bg-border bg-bg-tertiary px-3 py-2 text-sm text-text-muted">
            <span className="inline-flex gap-1">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-hibiscus-300" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-hibiscus-300 [animation-delay:0.15s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-hibiscus-300 [animation-delay:0.3s]" />
            </span>
          </div>
        )}
      </div>

      {/* Suggestions */}
      {messages.length <= 1 && (
        <div className="flex flex-wrap gap-1.5 border-t border-bg-border px-4 py-2.5">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => setInput(s)}
              className="rounded-md border border-bg-border bg-bg-tertiary px-2.5 py-1 text-[11px] text-text-muted hover:border-cherry-700 hover:text-hibiscus-200"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="flex items-center gap-2 border-t border-bg-border p-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder={`Ask about ${ticker}...`}
          className="input-base flex-1"
        />
        <button
          onClick={sendMessage}
          disabled={loading || !input.trim()}
          className="btn-primary flex items-center justify-center p-2.5 disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
