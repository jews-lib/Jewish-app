"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BookOpen, Search } from "lucide-react";
import type { LibraryBook } from "@/lib/types";
import { truncate } from "@/lib/text";

export function CategoryBookGrid({ books }: { books: LibraryBook[] }) {
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return books;
    return books.filter(
      (book) =>
        book.title.toLowerCase().includes(query) ||
        book.heTitle.includes(q.trim()) ||
        book.description.toLowerCase().includes(query)
    );
  }, [books, q]);

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
          {filtered.length.toLocaleString()} {filtered.length === 1 ? "book" : "books"}
        </div>
        {books.length > 8 && (
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input
              value={q}
              onChange={(event) => setQ(event.target.value)}
              placeholder="Filter this shelf…"
              className="input h-10 pl-9 text-xs"
              aria-label="Filter books on this shelf"
            />
          </div>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((book) => (
          <Link
            key={book.title}
            href={`/book/${encodeURIComponent(book.title)}`}
            className="group flex min-h-[132px] flex-col rounded-2xl border border-line bg-surface p-5 transition-all duration-300 ease-silk hover:-translate-y-0.5 hover:border-gold/40 hover:shadow-lift"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface2 text-gold">
                <BookOpen className="h-4 w-4" />
              </div>
              <span className="max-w-[55%] truncate font-hebrew text-sm text-muted" dir="rtl">
                {book.heTitle}
              </span>
            </div>
            <h3 className="mt-3 font-serif text-lg font-semibold leading-tight text-ink">
              {book.title}
            </h3>
            {book.description && (
              <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-muted">
                {truncate(book.description, 150)}
              </p>
            )}
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line bg-surface/60 py-12 text-center text-sm text-muted">
          No books on this shelf match “{q}”.
        </div>
      )}
    </div>
  );
}
