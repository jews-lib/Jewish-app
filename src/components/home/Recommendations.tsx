"use client";

import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { buildRecommendations } from "@/lib/recommendations";
import { useBookmarks, useHistory, useNotes } from "@/lib/store";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Recommendations() {
  const { items: history, ready: historyReady } = useHistory();
  const { items: bookmarks } = useBookmarks();
  const { items: notes } = useNotes();

  const recommendations = buildRecommendations(
    { history, bookmarks, notes },
    6
  );

  return (
    <section>
      <SectionHeading
        eyebrow="Chosen for this moment"
        title="Recommended for you"
        description={
          history.length
            ? "Suggestions shaped by what you've been reading — and by the classics that reward returning."
            : "A few doors into the library, chosen to be opened today."
        }
        action={{ href: "/discover", label: "Discover more" }}
      />
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {!historyReady
          ? [0, 1, 2, 3].map((i) => (
              <div key={i} className="skeleton h-36 rounded-2xl" />
            ))
          : recommendations.slice(0, 4).map((recommendation) => (
              <Link
                key={recommendation.ref}
                href={recommendation.href}
                className="group relative overflow-hidden rounded-2xl border border-line bg-surface p-5 transition-all duration-300 ease-silk hover:-translate-y-0.5 hover:border-gold/40 hover:shadow-lift"
              >
                <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gold/5 transition-transform duration-500 group-hover:scale-125" />
                <div className="relative">
                  <div className="flex items-center justify-between gap-3">
                    <span className="chip border-gold/25 bg-gold/5 text-gold">
                      <Sparkles className="h-3 w-3" />
                      {recommendation.category}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-muted transition group-hover:text-gold" />
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-3">
                    <h3 className="font-serif text-xl font-semibold text-ink">
                      {recommendation.title}
                    </h3>
                    <span className="shrink-0 font-hebrew text-sm text-muted" dir="rtl">
                      {recommendation.heTitle}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-muted">
                    {recommendation.description}
                  </p>
                  <div className="mt-3 text-[10px] font-medium uppercase tracking-[0.12em] text-gold/80">
                    {recommendation.reason}
                  </div>
                </div>
              </Link>
            ))}
      </div>
    </section>
  );
}
