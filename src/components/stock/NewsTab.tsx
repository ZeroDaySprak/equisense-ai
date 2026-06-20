"use client";

import { useState, useEffect } from "react";
import { ExternalLink } from "lucide-react";
import { getSentimentColor, timeAgo } from "@/lib/utils";
import type { NewsItem } from "@/types";

interface NewsTabProps {
  ticker: string;
}

export default function NewsTab({ ticker }: NewsTabProps) {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/news?ticker=${ticker}`)
      .then((r) => r.json())
      .then((d) => setNews(d.news ?? []))
      .finally(() => setLoading(false));
  }, [ticker]);

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skeleton h-20" />
        ))}
      </div>
    );
  }

  if (news.length === 0) {
    return (
      <div className="card p-10 text-center text-sm text-text-muted">
        No recent news found for {ticker}.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {news.map((item, i) => (
        <a
          key={i}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="card-hover flex gap-3 p-3"
        >
          {item.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.image}
              alt=""
              className="h-16 w-20 shrink-0 rounded-md object-cover"
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
          )}
          <div className="flex-1">
            <div className="flex items-center gap-2 text-[11px] text-text-muted">
              <span>{item.site}</span>
              <span>·</span>
              <span>{timeAgo(item.publishedDate)}</span>
              {item.sentiment && (
                <span className={getSentimentColor(item.sentiment)}>· {item.sentiment}</span>
              )}
            </div>
            <p className="mt-1 text-sm font-medium leading-snug text-text-primary line-clamp-2">
              {item.title}
            </p>
            <p className="mt-1 text-xs text-text-muted line-clamp-1">{item.text}</p>
          </div>
          <ExternalLink className="h-3.5 w-3.5 shrink-0 self-start text-text-faint" />
        </a>
      ))}
    </div>
  );
}
