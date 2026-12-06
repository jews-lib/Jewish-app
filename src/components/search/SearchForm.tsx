"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { rememberSearch, useSearches } from "@/lib/store";

const SUGGESTIONS = [
  "creation",
  "Shabbat",
  "mercy",
  "Jerusalem",
  "teshuvah",
  "Mishnah",
  "light",
  "peace",
];

export function SearchForm({
  initialQuery = "",
  compact = false,
}: {
  initialQuery?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initialQuery);
  const inputRef = useRef<HTMLInputElement>(null);
  const { items: recent, ready } = useSearches();

  useEffect(() => {
    setQ(initialQuery);
  }, [initialQuery]);

  const submit = (value: string) => {
    const query = value.trim();
    if (!query) return;
    rememberSearch(query);
    router.push(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <div className="w-full">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit(q);
        }}
        className="relative"
      >
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gold" />
        <input
          ref={inputRef}
          value={q}
          onChange={(event) => setQ(event.target.value)}
          placeholder="Search texts, books, and ideas…"
          className={cn(
            "input w-full border-line bg-surface pl-12 pr-28 shadow-card",
            compact ? "h-11 text-sm" : "h-14 text-base"
          )}
          aria-label="Search the library"
        />
        {q && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              inputRef.current?.focus();
            }}
            className="absolute right-[4.6rem] top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:bg-surface2 hover:text-ink"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="submit"
          className="btn-primary absolute right-1.5 top-1/2 h-10 -translate-y-1/2 px-4"
        >
          Search
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      {!compact && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
            Try
          </span>
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => submit(suggestion)}
              className="chip hover:border-gold/40 hover:text-ink"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {!compact && ready && recent.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
            Recent
          </span>
          {recent.slice(0, 6).map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => submit(term)}
              className="rounded-full border border-line bg-surface2/40 px-2.5 py-1 text-[11px] text-muted transition hover:border-gold/30 hover:text-ink"
            >
              {term}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
