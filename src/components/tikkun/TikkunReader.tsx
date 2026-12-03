"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Printer,
  ScrollText,
  WrapText,
} from "lucide-react";
import { cn } from "@/lib/cn";
import type { TikkunLine } from "@/lib/types";
import type { TikkunPageSpan } from "@/lib/tikkun";
import {
  aliyahLabel,
  aliyahTitle,
  resolveTikkunLine,
} from "@/lib/text";

interface TikkunReaderProps {
  page: number;
  lines: TikkunLine[];
  spans: TikkunPageSpan[];
  focusSlug?: string;
  initialLine?: number;
  prevParsha: { slug: string; name: string; he: string; page: number } | null;
  nextParsha: { slug: string; name: string; he: string; page: number } | null;
  totalPages: number;
}

export function TikkunReader({
  page,
  lines,
  spans,
  focusSlug,
  initialLine,
  prevParsha,
  nextParsha,
  totalPages,
}: TikkunReaderProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"kri" | "ketiv">("kri");
  const [showNikkud, setShowNikkud] = useState(true);
  const [showTeamim, setShowTeamim] = useState(true);
  const [wrap, setWrap] = useState(false);
  const [size, setSize] = useState(21);
  const [pageInput, setPageInput] = useState(String(page));
  const didScroll = useRef(false);
  const sheetRef = useRef<HTMLDivElement>(null);

  const primarySpan =
    spans.find((span) => span.slug === focusSlug) ||
    spans.find((span) => span.startsHere) ||
    spans[0];

  useEffect(() => {
    setPageInput(String(page));
    didScroll.current = false;
  }, [page]);

  useEffect(() => {
    // Long tikkun lines are wider than a phone. Wrap them once on arrival;
    // the toolbar toggle still lets a reader return to the exact line layout.
    if (window.matchMedia("(max-width: 639px)").matches) {
      setWrap(true);
    }
  }, []);

  useEffect(() => {
    if (didScroll.current) return;
    const target =
      initialLine ||
      spans.find((span) => span.startsHere)?.startLine ||
      null;
    if (!target) return;
    const timer = window.setTimeout(() => {
      const element = document.getElementById(`tikkun-line-${target}`);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
        didScroll.current = true;
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [initialLine, spans, page]);

  // Hebrew lines begin at the right edge. On a narrow screen the sheet scrolls
  // horizontally, so start there rather than at the end of each line.
  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet || wrap) return;
    const timer = window.setTimeout(() => {
      sheet.scrollLeft = sheet.scrollWidth;
    }, 240);
    return () => window.clearTimeout(timer);
  }, [page, wrap, size, mode, showNikkud, showTeamim]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
      ) {
        return;
      }
      if (event.key === "ArrowLeft" && page < totalPages) {
        router.push(`/tikkun/${page + 1}${queryFor(primarySpan)}`);
      }
      if (event.key === "ArrowRight" && page > 1) {
        router.push(`/tikkun/${page - 1}${queryFor(primarySpan)}`);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [page, totalPages, router, spans]);

  const lineSpan = useMemo(() => {
    const map = new Map<number, TikkunPageSpan>();
    for (const span of spans) {
      for (let line = span.startLine; line <= span.endLine; line += 1) {
        map.set(line, span);
      }
    }
    return map;
  }, [spans]);

  const jumpToPage = (value: number) => {
    const next = Math.max(1, Math.min(totalPages, Math.floor(value) || 1));
    router.push(`/tikkun/${next}${queryFor(primarySpan)}`);
  };

  return (
    <div>
      <div className="flex flex-col gap-4 pb-6 pt-1 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="eyebrow">The tikkun · התיקון</span>
            <span className="chip border-gold/25 bg-gold/5 text-gold">
              <ScrollText className="h-3 w-3" />
              Page {page} of {totalPages}
            </span>
          </div>
          <h1 className="mt-2 font-serif text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl">
            {primarySpan ? (
              <>
                Parashat{" "}
                <span className="italic text-gold">{primarySpan.name}</span>
              </>
            ) : (
              "The tikkun"
            )}
          </h1>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-hebrew text-xl text-gold" dir="rtl">
              {primarySpan ? primarySpan.he : "תיקון"}
            </span>
            <span className="text-xs text-muted">
              {primarySpan
                ? primarySpan.ref
                : "A faithful scroll layout, page by page"}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {prevParsha && (
            <Link
              href={`/tikkun/${prevParsha.page}?parsha=${prevParsha.slug}`}
              className="btn-ghost"
              title={`Previous: ${prevParsha.name}`}
            >
              <ChevronRight className="h-4 w-4" />
              <span className="hidden sm:inline">{prevParsha.name}</span>
            </Link>
          )}
          {nextParsha && (
            <Link
              href={`/tikkun/${nextParsha.page}?parsha=${nextParsha.slug}`}
              className="btn-ghost"
              title={`Next: ${nextParsha.name}`}
            >
              <span className="hidden sm:inline">{nextParsha.name}</span>
              <ChevronLeft className="h-4 w-4" />
            </Link>
          )}
          <Link href="/tikkun" className="btn-primary">
            <BookOpen className="h-4 w-4" />
            All parshiyot
          </Link>
        </div>
      </div>

      <div className="sticky top-16 z-20 -mx-4 mb-5 border-y border-line bg-background/90 px-3 py-2.5 backdrop-blur-xl sm:mx-0 sm:rounded-2xl sm:border sm:px-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center gap-0.5 rounded-full border border-line bg-surface p-0.5">
            <Link
              href={`/tikkun/${page - 1}${queryFor(primarySpan)}`}
              aria-disabled={page <= 1}
              className={cn(
                "btn-icon h-8 w-8",
                page <= 1 && "pointer-events-none opacity-30"
              )}
              aria-label="Previous page"
            >
              <ChevronRight className="h-4 w-4" />
            </Link>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                jumpToPage(Number(pageInput));
              }}
              className="flex items-center gap-1 px-1"
            >
              <input
                value={pageInput}
                onChange={(event) => setPageInput(event.target.value)}
                inputMode="numeric"
                className="w-10 rounded-md border border-line bg-surface2/60 px-1 py-1 text-center text-[11px] font-semibold text-ink focus:border-gold/60 focus:outline-none"
                aria-label="Tikkun page number"
              />
              <span className="text-[10px] text-muted">/ {totalPages}</span>
            </form>
            <Link
              href={`/tikkun/${page + 1}${queryFor(primarySpan)}`}
              aria-disabled={page >= totalPages}
              className={cn(
                "btn-icon h-8 w-8",
                page >= totalPages && "pointer-events-none opacity-30"
              )}
              aria-label="Next page"
            >
              <ChevronLeft className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex rounded-full border border-line bg-surface p-0.5">
            <button
              type="button"
              onClick={() => setMode("kri")}
              className={cn(
                "rounded-full px-2.5 py-1.5 font-hebrew text-[11px] transition",
                mode === "kri"
                  ? "bg-ink text-background shadow-sm"
                  : "text-muted hover:text-ink"
              )}
              aria-pressed={mode === "kri"}
              title="Show the kri (read) form"
            >
              קרי
            </button>
            <button
              type="button"
              onClick={() => setMode("ketiv")}
              className={cn(
                "rounded-full px-2.5 py-1.5 font-hebrew text-[11px] transition",
                mode === "ketiv"
                  ? "bg-ink text-background shadow-sm"
                  : "text-muted hover:text-ink"
              )}
              aria-pressed={mode === "ketiv"}
              title="Show the ketiv (written) form"
            >
              כתיב
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowNikkud((value) => !value)}
            className={cn(
              "rounded-full border px-2.5 py-1.5 font-hebrew text-[11px] transition",
              showNikkud
                ? "border-gold/40 bg-gold/10 text-gold"
                : "border-line bg-surface text-muted hover:text-ink"
            )}
            aria-pressed={showNikkud}
          >
            ניקוד
          </button>
          <button
            type="button"
            onClick={() => setShowTeamim((value) => !value)}
            className={cn(
              "rounded-full border px-2.5 py-1.5 font-hebrew text-[11px] transition",
              showTeamim
                ? "border-gold/40 bg-gold/10 text-gold"
                : "border-line bg-surface text-muted hover:text-ink"
            )}
            aria-pressed={showTeamim}
          >
            טעמים
          </button>

          <button
            type="button"
            onClick={() => setWrap((value) => !value)}
            className={cn(
              "btn-ghost h-8 gap-1.5 px-2.5 py-1 text-[10px]",
              wrap && "border-gold/40 bg-gold/5 text-gold"
            )}
            aria-pressed={wrap}
            title="Wrap long lines"
          >
            <WrapText className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Wrap</span>
          </button>

          <div className="flex items-center rounded-full border border-line bg-surface">
            <button
              type="button"
              onClick={() => setSize((value) => Math.max(15, value - 1))}
              className="btn-icon h-7 w-7"
              aria-label="Decrease tikkun text size"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="min-w-5 text-center text-[10px] font-medium text-muted">
              {size}
            </span>
            <button
              type="button"
              onClick={() => setSize((value) => Math.min(30, value + 1))}
              className="btn-icon h-7 w-7"
              aria-label="Increase tikkun text size"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="btn-icon ml-auto h-8 w-8"
            aria-label="Print this page"
            title="Print"
          >
            <Printer className="h-4 w-4" />
          </button>
        </div>
      </div>

      {spans.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {spans.map((span) => (
            <Link
              key={span.slug}
              href={`/tikkun/${span.startsHere ? page : span.startPage}?parsha=${span.slug}#tikkun-line-${span.startLine}`}
              className="group flex items-center gap-2 rounded-full border border-gold/25 bg-gold/[0.06] px-3 py-1.5 text-[11px] text-muted transition hover:border-gold/50 hover:text-ink"
              title={`Read ${span.name} from its beginning`}
            >
              <span className="font-hebrew text-sm text-gold" dir="rtl">
                {span.he}
              </span>
              <span className="font-medium text-ink">{span.name}</span>
              <span className="hidden text-muted/70 sm:inline">{span.ref}</span>
              <ArrowLeft className="h-3 w-3 text-gold" />
            </Link>
          ))}
        </div>
      )}

      {!wrap && (
        <p className="mb-2 text-[10px] uppercase tracking-[0.16em] text-muted sm:hidden">
          Swipe the sheet sideways · or turn on Wrap
        </p>
      )}

      <div
        ref={sheetRef}
        className="tikkun-sheet overflow-x-auto overscroll-x-contain rounded-2xl px-4 py-6 sm:px-8 sm:py-9"
      >
        <div className={cn("mx-auto", wrap ? "w-full" : "min-w-max")}>
          <div className="mb-5 flex items-center justify-between border-b border-[#cdb98d]/50 pb-3 text-[10px] font-medium uppercase tracking-[0.16em] text-[#6d5124]/80">
            <span>Torah · תורה</span>
            <span className="font-hebrew text-sm normal-case tracking-normal">
              {spans.map((span) => span.he).join(" · ") || `עמוד ${page}`}
            </span>
            <span>Page {page}</span>
          </div>

          <div style={{ ["--tikkun-size" as string]: `${size}px` }}>
            {lines.map((line, index) => {
              const lineNumber = index + 1;
              const span = lineSpan.get(lineNumber);
              const startsSpan =
                span && span.startsHere && span.startLine === lineNumber;
              const raw = line.text
                .map((column) => column.join(" "))
                .join(" ");
              const resolved = resolveTikkunLine(raw, {
                mode,
                showNikkud,
                showTeamim,
              });
              const verse = line.verses[0];

              return (
                <div key={lineNumber} id={`tikkun-line-${lineNumber}`}>
                  {startsSpan && (
                    <div className="mb-2 mt-6 flex items-center gap-3 text-[#6d5124]">
                      <span className="h-px flex-1 bg-[#cdb98d]/60" />
                      <span className="font-hebrew text-base">
                        פרשת {span.he}
                      </span>
                      <span className="text-[9px] font-semibold uppercase tracking-[0.18em]">
                        {span.name}
                      </span>
                      <span className="h-px flex-1 bg-[#cdb98d]/60" />
                    </div>
                  )}
                  <div
                    className={cn(
                      "group flex items-start gap-2 rounded-md px-1 transition-colors sm:gap-3",
                      span && "bg-[#a07c42]/[0.055]",
                      !span && lineNumber % 2 === 0 && "bg-[#241f17]/[0.012]"
                    )}
                  >
                    <div className="flex w-7 shrink-0 flex-col items-center gap-1 pt-2 text-[#6d5124]/70 sm:w-9">
                      <span className="select-none text-[8px] tabular-nums">
                        {lineNumber}
                      </span>
                      {line.aliyot.map((aliyah, aliyahIndex) => (
                        <span
                          key={`${aliyah.standard}-${aliyahIndex}`}
                          className="tikkun-aliyah-static"
                          title={aliyahTitle(aliyah)}
                        >
                          {aliyahLabel(aliyah)}
                        </span>
                      ))}
                    </div>

                    <div
                      className={cn(
                        "tikkun-line min-w-0 flex-1 py-1",
                        wrap && "whitespace-normal"
                      )}
                      style={wrap ? { whiteSpace: "normal" } : undefined}
                      dir="rtl"
                    >
                      {resolved.text}
                      {resolved.nunHafucha && (
                        <span className="mx-1 text-[#8a6a2f]">׆</span>
                      )}
                    </div>

                    <div className="w-10 shrink-0 pt-2 text-left text-[8px] tabular-nums text-[#6d5124]/45 sm:w-12">
                      {verse ? `${verse.chapter}:${verse.verse}` : ""}
                    </div>
                  </div>
                  {line.isPetucha && (
                    <div className="flex items-center gap-2 py-1.5 pl-9 pr-12 sm:pl-12">
                      <span className="h-px flex-1 bg-[#cdb98d]/30" />
                      <span className="text-[10px] text-[#8a6a2f]/50">✦</span>
                      <span className="h-px flex-1 bg-[#cdb98d]/30" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-[#cdb98d]/50 pt-3 text-[9px] font-medium uppercase tracking-[0.18em] text-[#6d5124]/60">
            <span>
              {mode === "kri" ? "Kri · read" : "Ketiv · written"}
            </span>
            <span>עמוד {page}</span>
            <span>tikkun.io layout</span>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-[11px] leading-5 text-muted">
          <span className="font-medium text-ink">Reading the tikkun.</span> The
          unmarked text is the ketiv; bracketed words give the kri. Switch the
          reading above, or hide the vowels for a scroll-like page.
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={`/tikkun/${page - 1}${queryFor(primarySpan)}`}
            className={cn("btn-ghost", page <= 1 && "pointer-events-none opacity-40")}
          >
            <ChevronRight className="h-4 w-4" />
            Previous
          </Link>
          <Link
            href={`/tikkun/${page + 1}${queryFor(primarySpan)}`}
            className={cn(
              "btn-ghost",
              page >= totalPages && "pointer-events-none opacity-40"
            )}
          >
            Next
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function queryFor(span: TikkunPageSpan | undefined): string {
  return span ? `?parsha=${span.slug}` : "";
}
