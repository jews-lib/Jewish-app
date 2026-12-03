import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock3,
  Compass,
  Search,
  Sparkles,
} from "lucide-react";
import { searchSefaria, SefariaError } from "@/lib/sefaria";
import { getLibrary } from "@/lib/library";
import { COLLECTIONS, SEEDS } from "@/lib/recommendations";
import type { SearchHit } from "@/lib/types";
import { SearchForm } from "@/components/search/SearchForm";
import { PageHeader } from "@/components/ui/PageHeader";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Search",
  description:
    "Search across Tanakh, Talmud, Midrash, Halakhah, and commentary in the Otzar library.",
};

const PAGE_SIZE = 20;

function highlight(text: string, query: string): React.ReactNode {
  const terms = query
    .split(/\s+/)
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .filter((term) => term.length > 1);
  if (terms.length === 0) return text;
  const pattern = new RegExp(`(${terms.join("|")})`, "gi");
  const parts = text.split(pattern);
  const matches = new Set(terms.map((term) => term.toLowerCase()));
  return parts.map((part, index) =>
    matches.has(part.toLowerCase()) ? (
      <mark
        key={index}
        className="rounded-sm bg-gold/20 px-0.5 text-ink"
      >
        {part}
      </mark>
    ) : (
      <span key={index}>{part}</span>
    )
  );
}

function ResultCard({ hit, query }: { hit: SearchHit; query: string }) {
  const category = hit.categories.slice(0, 2).join(" · ");
  return (
    <Link
      href={`/read/${encodeURIComponent(hit.ref)}`}
      className="group block rounded-2xl border border-line bg-surface p-5 transition-all duration-300 ease-silk hover:-translate-y-0.5 hover:border-gold/40 hover:shadow-lift"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip border-gold/25 bg-gold/5 text-[10px] text-gold">
              {category || "Library"}
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
              {hit.lang === "he" ? "Hebrew" : "English"}
            </span>
          </div>
          <h3 className="mt-2 font-serif text-xl font-semibold text-ink">
            {hit.title || hit.ref}
          </h3>
          <div className="mt-0.5 text-[11px] text-muted">{hit.ref}</div>
        </div>
        <ArrowUpRightIcon />
      </div>

      {hit.snippet && (
        <p className="mt-3 text-sm leading-7 text-muted">
          {highlight(hit.snippet, query)}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="font-hebrew text-sm text-muted" dir="rtl">
          {hit.heRef}
        </span>
        <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted transition group-hover:text-gold">
          Open
          <ArrowRight className="h-3 w-3" />
        </span>
      </div>
    </Link>
  );
}

function ArrowUpRightIcon() {
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-muted transition group-hover:border-gold/40 group-hover:text-gold">
      <ArrowRight className="h-3.5 w-3.5 -rotate-45" />
    </span>
  );
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q, page: rawPage } = await searchParams;
  const query = (q || "").trim();
  const page = Math.max(1, Number.parseInt(rawPage || "1", 10) || 1);
  const library = getLibrary();

  let results: Awaited<ReturnType<typeof searchSefaria>> | null = null;
  let error = "";

  if (query) {
    try {
      results = await searchSefaria(query, PAGE_SIZE, (page - 1) * PAGE_SIZE);
    } catch (reason) {
      error =
        reason instanceof SefariaError
          ? reason.message
          : "The search service is resting for a moment. Please try again.";
    }
  }

  const totalPages = results
    ? Math.min(60, Math.ceil(results.total / PAGE_SIZE))
    : 0;
  const start = (page - 1) * PAGE_SIZE + 1;
  const end = results ? Math.min(page * PAGE_SIZE, results.total) : 0;

  return (
    <div>
      <PageHeader
        eyebrow="Search · חיפוש"
        title={query ? "Search results" : "Search the library."}
        heTitle={query ? undefined : "חפש בכל הספרים"}
        description={
          query
            ? undefined
            : "One search across the whole Jewish bookshelf — Torah and Talmud, midrash and law, prayer and philosophy. Search in English or Hebrew."
        }
      />

      <div className="mb-8">
        <SearchForm initialQuery={query} />
      </div>

      {!query && (
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="space-y-8">
            <section>
              <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-ink">
                <Sparkles className="h-5 w-5 text-gold" />
                A few doorways
              </h2>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {SEEDS.slice(0, 6).map((seed) => (
                  <Link
                    key={seed.ref}
                    href={`/read/${encodeURIComponent(seed.ref)}`}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3 transition hover:border-gold/40 hover:bg-surface2/40"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-ink">
                        {seed.title}
                      </span>
                      <span className="block truncate text-[11px] text-muted">
                        {seed.ref} · {seed.category}
                      </span>
                    </span>
                    <span className="font-hebrew text-sm text-gold" dir="rtl">
                      {seed.heTitle}
                    </span>
                  </Link>
                ))}
              </div>
            </section>

            <section>
              <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-ink">
                <Compass className="h-5 w-5 text-gold" />
                Browse a shelf
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {library.slice(0, 10).map((category) => (
                  <Link
                    key={category.slug}
                    href={`/library/${category.slug}`}
                    className="chip hover:border-gold/40 hover:text-ink"
                  >
                    {category.title}
                    <span className="text-[10px] text-muted/70">
                      {category.count.toLocaleString()}
                    </span>
                  </Link>
                ))}
              </div>
            </section>

            <section>
              <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-ink">
                <BookOpen className="h-5 w-5 text-gold" />
                Collections
              </h2>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {COLLECTIONS.slice(0, 4).map((collection) => (
                  <Link
                    key={collection.slug}
                    href={`/discover#${collection.slug}`}
                    className="group rounded-xl border border-line bg-surface p-4 transition hover:border-gold/40"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif text-lg font-semibold text-ink">
                        {collection.title}
                      </span>
                      <span className="font-hebrew text-sm text-muted" dir="rtl">
                        {collection.he}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">
                      {collection.description}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-line bg-surface p-5">
              <div className="eyebrow">Search tips</div>
              <ul className="mt-3 space-y-3 text-xs leading-5 text-muted">
                <li>
                  <span className="font-medium text-ink">“A phrase in quotes”</span>{" "}
                  finds the exact words.
                </li>
                <li>
                  <span className="font-medium text-ink">Hebrew works too.</span>{" "}
                  Try בראשית or תהילים.
                </li>
                <li>
                  <span className="font-medium text-ink">A reference jumps</span>{" "}
                  — try Genesis 1:1 or Berakhot 2a in the bar.
                </li>
                <li>
                  <span className="font-medium text-ink">One word at a time</span>{" "}
                  often works better than a sentence.
                </li>
              </ul>
            </div>
            <div className="rounded-2xl border border-line bg-surface2/45 p-5 text-xs leading-6 text-muted">
              <span className="font-medium text-ink">Powered by Sefaria.</span>{" "}
              Search covers the open Sefaria library — tens of thousands of
              texts, in Hebrew and translation.
            </div>
          </aside>
        </div>
      )}

      {query && (
        <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
              <div className="text-sm text-muted">
                {error ? (
                  "Search unavailable"
                ) : results ? (
                  <>
                    <span className="font-semibold text-ink">
                      {results.total.toLocaleString()}
                    </span>{" "}
                    {results.total === 1 ? "result" : "results"} for{" "}
                    <span className="font-serif text-lg italic text-ink">
                      “{query}”
                    </span>
                  </>
                ) : (
                  "Searching…"
                )}
              </div>
              {results && results.total > 0 && (
                <div className="flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
                  <span className="flex items-center gap-1">
                    <Clock3 className="h-3 w-3" />
                    {results.took ? `${results.took} ms` : "Sefaria"}
                  </span>
                  <span>
                    {start}–{end} of {results.total.toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            {error ? (
              <div className="rounded-2xl border border-wine/25 bg-wine/5 p-6">
                <h3 className="font-serif text-xl font-semibold text-wine">
                  We couldn't complete that search.
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted">{error}</p>
                <div className="mt-4 flex gap-2">
                  <Link
                    href={`/search?q=${encodeURIComponent(query)}`}
                    className="btn-ghost"
                  >
                    Try again
                  </Link>
                  <Link href="/library" className="btn-primary">
                    Browse instead
                  </Link>
                </div>
              </div>
            ) : results && results.hits.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line bg-surface/60 px-6 py-16 text-center">
                <Search className="mx-auto h-8 w-8 text-gold/50" />
                <h3 className="mt-4 font-serif text-2xl font-semibold text-ink">
                  Nothing found for “{query}”.
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
                  Try a shorter phrase, a single word, or a reference. You can
                  also browse the shelves and find your way in from there.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  <Link href="/library" className="btn-primary">
                    Browse the library
                  </Link>
                  <Link href="/discover" className="btn-ghost">
                    Discover a text
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {results?.hits.map((hit, index) => (
                  <ResultCard
                    key={`${hit.ref}-${index}`}
                    hit={hit}
                    query={query}
                  />
                ))}
              </div>
            )}

            {results && totalPages > 1 && (
              <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-5">
                <Link
                  href={`/search?q=${encodeURIComponent(query)}&page=${page - 1}`}
                  className={
                    page <= 1
                      ? "btn-ghost pointer-events-none opacity-40"
                      : "btn-ghost"
                  }
                >
                  <ArrowLeft className="h-4 w-4" />
                  Previous
                </Link>
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                  Page {page} of {totalPages}
                </span>
                <Link
                  href={`/search?q=${encodeURIComponent(query)}&page=${page + 1}`}
                  className={
                    page >= totalPages
                      ? "btn-ghost pointer-events-none opacity-40"
                      : "btn-ghost"
                  }
                >
                  Next
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-line bg-surface p-5">
              <div className="eyebrow">Refine</div>
              <p className="mt-2 text-xs leading-5 text-muted">
                Search is literal. Use fewer words, try a Hebrew term, or open a
                result and follow the commentary from there.
              </p>
              <div className="mt-4 space-y-1.5">
                {["Torah", "Talmud", "Midrash", "Halakhah"].map((shelf) => (
                  <Link
                    key={shelf}
                    href={`/library/${shelf.toLowerCase()}`}
                    className="flex items-center justify-between rounded-lg px-2 py-1.5 text-xs text-muted transition hover:bg-surface2 hover:text-ink"
                  >
                    {shelf}
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-5">
              <div className="eyebrow">A different door</div>
              <Link
                href="/discover"
                className="mt-3 flex items-center gap-2 text-sm font-medium text-ink hover:text-gold"
              >
                <Compass className="h-4 w-4 text-gold" />
                Discover a text
              </Link>
              <Link
                href="/calendar"
                className="mt-2 flex items-center gap-2 text-sm font-medium text-ink hover:text-gold"
              >
                <Clock3 className="h-4 w-4 text-gold" />
                Today's learning
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
