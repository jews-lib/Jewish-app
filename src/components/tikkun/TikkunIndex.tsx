"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import type { TikkunParsha } from "@/lib/types";

interface Group {
  number: number;
  name: string;
  he: string;
  english: string;
  parshiyot: TikkunParsha[];
}

export function TikkunIndex({
  groups,
  currentSlug,
}: {
  groups: Group[];
  currentSlug?: string;
}) {
  const [q, setQ] = useState("");
  const [book, setBook] = useState<number | "all">("all");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return groups
      .filter((group) => book === "all" || group.number === book)
      .map((group) => ({
        ...group,
        parshiyot: group.parshiyot.filter((parsha) => {
          if (!query) return true;
          return (
            parsha.name.toLowerCase().includes(query) ||
            parsha.he.includes(q.trim()) ||
            parsha.ref.toLowerCase().includes(query) ||
            group.english.toLowerCase().includes(query)
          );
        }),
      }))
      .filter((group) => group.parshiyot.length > 0);
  }, [groups, q, book]);

  return (
    <div>
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setBook("all")}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-medium transition",
              book === "all"
                ? "bg-ink text-background shadow-sm"
                : "bg-surface2/60 text-muted hover:text-ink"
            )}
          >
            All five books
          </button>
          {groups.map((group) => (
            <button
              key={group.number}
              type="button"
              onClick={() => setBook(group.number)}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition",
                book === group.number
                  ? "bg-ink text-background shadow-sm"
                  : "bg-surface2/60 text-muted hover:text-ink"
              )}
            >
              <span className="font-hebrew text-sm" dir="rtl">
                {group.he}
              </span>
              {group.english}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:max-w-[240px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Find a parsha…"
            className="input h-10 pl-9 text-xs"
            aria-label="Find a parsha"
          />
        </div>
      </div>

      <div className="mt-6 space-y-9">
        {filtered.map((group) => (
          <section key={group.number}>
            <div className="mb-3 flex items-end justify-between gap-3 border-b border-line pb-2">
              <div className="flex items-baseline gap-3">
                <h2 className="font-serif text-2xl font-semibold text-ink">
                  {group.english}
                </h2>
                <span className="font-hebrew text-lg text-gold" dir="rtl">
                  ספר {group.he}
                </span>
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                {group.parshiyot.length} parshiyot
              </span>
            </div>

            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {group.parshiyot.map((parsha) => {
                const isCurrent = parsha.slug === currentSlug;
                const page = parsha.tikkun.startPage || 1;
                return (
                  <Link
                    key={parsha.slug}
                    href={`/tikkun/${page}?parsha=${parsha.slug}`}
                    className={cn(
                      "group flex items-center gap-3 rounded-xl border bg-surface px-4 py-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/40 hover:shadow-card",
                      isCurrent
                        ? "border-gold/50 bg-gold/[0.06]"
                        : "border-line"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-hebrew text-lg",
                        isCurrent
                          ? "bg-gold text-white"
                          : "bg-surface2 text-gold"
                      )}
                      dir="rtl"
                    >
                      {parsha.he.slice(0, 1)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate font-serif text-lg font-semibold text-ink">
                          {parsha.name}
                        </span>
                        {isCurrent && (
                          <span className="shrink-0 rounded-full bg-gold/15 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-gold">
                            This week
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block truncate text-[10px] text-muted">
                        {parsha.ref}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-[9px] font-semibold uppercase tracking-[0.1em] text-muted">
                        Page
                      </span>
                      <span className="block font-serif text-base font-semibold text-ink">
                        {parsha.tikkun.startPage ?? "—"}
                      </span>
                    </span>
                    <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-muted transition group-hover:text-gold" />
                  </Link>
                );
              })}
            </div>
          </section>
        ))}

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line bg-surface/60 py-14 text-center text-sm text-muted">
            No parsha matches “{q}”.
          </div>
        )}
      </div>
    </div>
  );
}
