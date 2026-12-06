"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Clock3,
  CornerDownLeft,
  Search,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { rememberSearch, useHistory } from "@/lib/store";

interface PaletteBook {
  book: {
    title: string;
    heTitle: string;
    categoryPath: string[];
  };
  categoryPath: string[];
}

const QUICK_LINKS = [
  { href: "/library", label: "Browse the library", he: "ספרייה" },
  { href: "/tikkun", label: "Open the tikkun", he: "תיקון" },
  { href: "/study", label: "Study with a partner", he: "חברותא" },
  { href: "/calendar", label: "Today's learning", he: "היום" },
  { href: "/discover", label: "Discover something new", he: "גילוי" },
];

const SUGGESTIONS = ["light", "Shabbat", "mercy", "Jerusalem", "teshuvah", "Mishnah"];

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [books, setBooks] = useState<PaletteBook[]>([]);
  const { items: history } = useHistory();

  useEffect(() => {
    if (!open) return;
    setQ("");
    setBooks([]);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open || q.trim().length < 2) {
      setBooks([]);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/library?q=${encodeURIComponent(q.trim())}&limit=6`,
          { signal: controller.signal }
        );
        if (!response.ok) return;
        const data = (await response.json()) as { results?: PaletteBook[] };
        setBooks(data.results || []);
      } catch {
        // Ignore aborted lookups.
      }
    }, 220);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [q, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const search = (value: string) => {
    const query = value.trim();
    if (!query) return;
    rememberSearch(query);
    onClose();
    router.push(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[8vh] sm:pt-[12vh]">
      <button
        type="button"
        aria-label="Close search"
        className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-xl animate-fade-up overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            search(q);
          }}
          className="flex items-center gap-3 border-b border-line px-5 py-4"
        >
          <Search className="h-5 w-5 shrink-0 text-gold" />
          <input
            ref={inputRef}
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Search texts, books, and ideas…"
            className="min-w-0 flex-1 bg-transparent text-[15px] text-ink placeholder:text-muted/70 focus:outline-none"
            aria-label="Search the library"
          />
          <button
            type="button"
            className="btn-icon -mr-2"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </form>

        <div className="max-h-[62vh] overflow-y-auto p-2">
          {q.trim().length >= 2 && books.length > 0 && (
            <div className="mb-2">
              <div className="px-3 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted/70">
                Books
              </div>
              {books.map((result) => (
                <Link
                  key={result.book.title}
                  href={`/book/${encodeURIComponent(result.book.title)}`}
                  onClick={onClose}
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
            </div>
          )}

          {q.trim().length >= 2 && (
            <button
              type="button"
              onClick={() => search(q)}
              className="flex w-full items-center gap-3 rounded-xl bg-gold/10 px-3 py-3 text-left transition hover:bg-gold/15"
            >
              <Search className="h-4 w-4 shrink-0 text-gold" />
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">
                Search all texts for “{q.trim()}”
              </span>
              <CornerDownLeft className="h-3.5 w-3.5 text-muted" />
            </button>
          )}

          {q.trim().length < 2 && (
            <>
              <div className="px-3 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted/70">
                Jump to
              </div>
              {QUICK_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={onClose}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-surface2"
                >
                  <ArrowRight className="h-4 w-4 shrink-0 text-gold" />
                  <span className="flex-1 text-sm font-medium text-ink">{link.label}</span>
                  <span className="font-hebrew text-xs text-muted" dir="rtl">
                    {link.he}
                  </span>
                </Link>
              ))}

              {history.length > 0 && (
                <>
                  <div className="px-3 pb-1.5 pt-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted/70">
                    Recent
                  </div>
                  {history.slice(0, 4).map((entry) => (
                    <Link
                      key={entry.id}
                      href={`/read/${encodeURIComponent(entry.ref)}`}
                      onClick={onClose}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-surface2"
                    >
                      <Clock3 className="h-4 w-4 shrink-0 text-muted" />
                      <span className="min-w-0 flex-1 truncate text-sm text-ink">
                        {entry.title}
                      </span>
                      <span className="max-w-[45%] truncate font-hebrew text-xs text-muted" dir="rtl">
                        {entry.heRef}
                      </span>
                    </Link>
                  ))}
                </>
              )}

              <div className="px-3 pb-1.5 pt-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted/70">
                Try a search
              </div>
              <div className="flex flex-wrap gap-2 px-3 pb-3 pt-1">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => search(suggestion)}
                    className={cn("chip hover:border-gold/40 hover:text-ink")}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line px-5 py-2.5 text-[10px] text-muted">
          <span className="flex items-center gap-1.5">
            <CornerDownLeft className="h-3 w-3" /> Enter to search
          </span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
