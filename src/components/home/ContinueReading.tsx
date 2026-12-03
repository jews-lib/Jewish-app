"use client";

import Link from "next/link";
import { ArrowUpRight, BookOpen, Clock3, Sparkles } from "lucide-react";
import { useHistory } from "@/lib/store";
import { SectionHeading } from "@/components/ui/SectionHeading";

const STARTERS = [
  {
    ref: "Genesis 1",
    title: "Begin at the beginning",
    he: "בראשית",
    category: "Tanakh",
  },
  {
    ref: "Berakhot 2a",
    title: "Open the Talmud",
    he: "ברכות",
    category: "Talmud",
  },
  {
    ref: "Mishnah Avot 1:1",
    title: "Meet the sages",
    he: "אבות",
    category: "Mishnah",
  },
];

function timeAgo(timestamp: number): string {
  const seconds = Math.max(1, Math.round((Date.now() - timestamp) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function ContinueReading() {
  const { items, ready } = useHistory();

  return (
    <section>
      <SectionHeading
        eyebrow="Pick up where you left off"
        title="Continue reading"
        action={{ href: "/saved", label: "Reading history" }}
      />
      <div className="mt-5">
        {!ready ? (
          <div className="grid gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton h-32 rounded-2xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-center gap-2 text-xs font-medium text-muted">
              <Sparkles className="h-3.5 w-3.5 text-gold" />
              Three good places to begin
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {STARTERS.map((starter) => (
                <Link
                  key={starter.ref}
                  href={`/read/${encodeURIComponent(starter.ref)}`}
                  className="group rounded-xl border border-line bg-surface2/40 p-4 transition hover:border-gold/40 hover:bg-surface2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-hebrew text-lg text-ink" dir="rtl">
                        {starter.he}
                      </div>
                      <div className="mt-1 text-sm font-medium text-ink">
                        {starter.title}
                      </div>
                      <div className="mt-0.5 text-[11px] text-muted">{starter.ref}</div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition group-hover:text-gold" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            {items.slice(0, 3).map((entry, index) => (
              <Link
                key={entry.id}
                href={`/read/${encodeURIComponent(entry.ref)}`}
                className="group relative overflow-hidden rounded-2xl border border-line bg-surface p-5 transition-all duration-300 ease-silk hover:-translate-y-0.5 hover:border-gold/40 hover:shadow-lift"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="chip">{entry.category || "Library"}</span>
                  {index === 0 && (
                    <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-gold">
                      <Clock3 className="h-3 w-3" />
                      {timeAgo(entry.viewedAt)}
                    </span>
                  )}
                </div>
                <div className="mt-4 line-clamp-1 font-serif text-xl font-semibold text-ink">
                  {entry.title}
                </div>
                <div className="mt-1 line-clamp-1 font-hebrew text-sm text-muted" dir="rtl">
                  {entry.heRef}
                </div>
                <div className="mt-4 flex items-center gap-1.5 text-[11px] font-medium text-muted transition group-hover:text-gold">
                  <BookOpen className="h-3.5 w-3.5" />
                  Continue reading
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
