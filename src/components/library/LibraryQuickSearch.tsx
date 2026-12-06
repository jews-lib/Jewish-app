"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, Search, X } from "lucide-react";
import type { LibraryBook } from "@/lib/types";

interface BookResult {
  book: LibraryBook;
  categoryPath: string[];
}

export function LibraryQuickSearch() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<BookResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (q.trim().length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/library?q=${encodeURIComponent(q.trim())}&limit=8`,
          { signal: controller.signal }
        );
        if (!response.ok) return;
        const data = (await response.json()) as { results?: BookResult[] };
        setResults(data.results || []);
        setOpen(true);
      } catch {
        // Ignore aborted requests.
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [q]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div ref={boxRef} className="relative w-full max-w-xl">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          value={q}
          onChange={(event) => setQ(event.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="Search 6,610 books by title…"
          className="input h-12 pl-11 pr-11 text-[15px] shadow-xs"
          aria-label="Search books by title"
        />
        {q && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              setResults([]);
              setOpen(false);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:bg-surface2 hover:text-ink"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {open && q.trim().length >= 2 && (
        <div className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-30 overflow-hidden rounded-2xl border border-line bg-surface p-2 shadow-2xl">
          {loading && results.length === 0 ? (
            <div className="space-y-2 p-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="skeleton h-12 rounded-xl" />
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="px-3 py-6 text-center text-sm text-muted">
              No book titles match “{q}”.{" "}
              <Link
                href={`/search?q=${encodeURIComponent(q)}`}
                className="font-medium text-gold hover:underline"
              >
                Search inside the texts
              </Link>
            </div>
          ) : (
            <>
              {results.map((result) => (
                <Link
                  key={result.book.title}
                  href={`/book/${encodeURIComponent(result.book.title)}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-surface2"
                >
                  <BookOpen className="h-4 w-4 shrink-0 text-gold" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">
                      {result.book.title}
                    </span>
                    <span className="block truncate text-[11px] text-muted">
                      {result.categoryPath.join(" · ")}
                    </span>
                  </span>
                  <span className="font-hebrew text-sm text-muted" dir="rtl">
                    {result.book.heTitle}
                  </span>
                </Link>
              ))}
              <Link
                href={`/search?q=${encodeURIComponent(q)}`}
                className="mt-1 flex items-center justify-between rounded-xl bg-gold/5 px-3 py-2.5 text-xs font-medium text-gold transition hover:bg-gold/10"
              >
                Search all texts for “{q}”
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
