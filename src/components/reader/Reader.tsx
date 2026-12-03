"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlignJustify,
  ChevronLeft,
  ChevronRight,
  Columns2,
  MessageSquareText,
  Minus,
  NotebookPen,
  Plus,
  Printer,
  StickyNote,
  Users,
} from "lucide-react";
import { cn } from "@/lib/cn";
import {
  addHighlight,
  addHistory,
  useHighlights,
  useNotes,
  useSettings,
} from "@/lib/store";
import type { CommentaryData, LanguageMode, TextData } from "@/lib/types";
import {
  HIGHLIGHT_COLORS,
  slugify,
  stripHtml,
  stripNikkud,
  stripTeamim,
} from "@/lib/text";
import { BookmarkButton } from "@/components/BookmarkButton";
import { CommentaryPanel } from "@/components/reader/CommentaryPanel";
import { NotesPanel } from "@/components/reader/NotesPanel";

const COLOR_KEYS = ["gold", "olive", "wine", "blue"] as const;

function displayHebrew(
  html: string,
  showNikkud: boolean,
  showTeamim: boolean
): string {
  let value = html;
  if (!showNikkud) value = stripNikkud(value);
  if (!showTeamim) value = stripTeamim(value);
  return value;
}

export function Reader({
  text,
  commentary,
}: {
  text: TextData;
  commentary: CommentaryData;
}) {
  const { settings, updateSettings } = useSettings();
  const { items: highlights } = useHighlights();
  const { items: notes } = useNotes();
  const [layout, setLayout] = useState<"side" | "stacked">("side");
  const [commentaryOpen, setCommentaryOpen] = useState(true);
  const [notesOpen, setNotesOpen] = useState(false);
  const [noteSegment, setNoteSegment] = useState<number | undefined>(undefined);
  const [progress, setProgress] = useState(0);

  const hasEnglish = text.segments.some(
    (segment) => segment.en && stripHtml(segment.en).length > 0
  );
  const language: LanguageMode = hasEnglish ? settings.language : "he";
  const notesForRef = notes.filter((note) => note.ref === text.ref);

  useEffect(() => {
    addHistory({
      ref: text.ref,
      title: text.title,
      heRef: text.heRef,
      category: text.topCategory,
    });
  }, [text.ref, text.title, text.heRef, text.topCategory]);

  useEffect(() => {
    const onScroll = () => {
      const root = document.documentElement;
      const max = root.scrollHeight - root.clientHeight;
      setProgress(max > 0 ? Math.min(100, (root.scrollTop / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [text.ref]);

  const openNote = (segment?: number) => {
    setNoteSegment(segment);
    setNotesOpen(true);
  };

  return (
    <div>
      <div className="pt-1">
        <nav className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-muted">
          <Link href="/library" className="hover:text-gold">
            Library
          </Link>
          <ChevronRight className="h-3 w-3 text-line" />
          <Link
            href={`/library/${slugify(text.topCategory)}`}
            className="hover:text-gold"
          >
            {text.topCategory || "Texts"}
          </Link>
          <ChevronRight className="h-3 w-3 text-line" />
          <span className="max-w-[45vw] truncate text-ink/70">{text.title}</span>
        </nav>

        <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="eyebrow">{text.category || text.topCategory}</span>
              {text.sectionRef !== text.ref && (
                <Link
                  href={`/read/${encodeURIComponent(text.sectionRef)}`}
                  className="chip hover:border-gold/40 hover:text-gold"
                >
                  Back to {text.sectionRef}
                </Link>
              )}
              {!hasEnglish && <span className="chip">Hebrew only</span>}
            </div>
            <h1 className="mt-2 font-serif text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl">
              {text.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-hebrew text-xl text-gold" dir="rtl">
                {text.heRef}
              </span>
              <span className="text-xs text-muted">{text.ref}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <BookmarkButton
              reference={text.ref}
              title={text.title}
              heRef={text.heRef}
              category={text.topCategory}
            />
            <button
              type="button"
              className="btn-ghost"
              onClick={() => openNote(undefined)}
            >
              <NotebookPen className="h-4 w-4" />
              Notes
              {notesForRef.length > 0 && (
                <span className="ml-0.5 rounded-full bg-gold/15 px-1.5 py-0.5 text-[9px] font-bold text-gold">
                  {notesForRef.length}
                </span>
              )}
            </button>
            <Link
              href={`/study?a=${encodeURIComponent(text.ref)}`}
              className="btn-ghost"
            >
              <Users className="h-4 w-4" />
              Chavruta
            </Link>
            <button
              type="button"
              className="btn-icon"
              onClick={() => window.print()}
              aria-label="Print this text"
              title="Print"
            >
              <Printer className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>
      </div>

      <div className="sticky top-16 z-20 -mx-4 mt-5 border-y border-line bg-background/85 px-3 py-2 backdrop-blur-xl sm:mx-0 sm:rounded-2xl sm:border sm:px-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex rounded-full border border-line bg-surface p-0.5">
            {(
              [
                { value: "he", label: "עברית" },
                { value: "both", label: "Both" },
                { value: "en", label: "EN" },
              ] as Array<{ value: LanguageMode; label: string }>
            )
              .filter((mode) => mode.value === "he" || hasEnglish)
              .map((mode) => (
                <button
                  key={mode.value}
                  type="button"
                  onClick={() => updateSettings({ language: mode.value })}
                  className={cn(
                    "rounded-full px-2.5 py-1.5 text-[10px] font-semibold transition sm:px-3",
                    language === mode.value
                      ? "bg-ink text-background shadow-sm"
                      : "text-muted hover:text-ink"
                  )}
                  aria-pressed={language === mode.value}
                >
                  {mode.label}
                </button>
              ))}
          </div>

          {language === "both" && (
            <div className="hidden rounded-full border border-line bg-surface p-0.5 sm:flex">
              <button
                type="button"
                onClick={() => setLayout("side")}
                className={cn(
                  "rounded-full p-1.5 transition",
                  layout === "side" ? "bg-surface2 text-ink" : "text-muted hover:text-ink"
                )}
                aria-label="Side-by-side layout"
                aria-pressed={layout === "side"}
              >
                <Columns2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setLayout("stacked")}
                className={cn(
                  "rounded-full p-1.5 transition",
                  layout === "stacked" ? "bg-surface2 text-ink" : "text-muted hover:text-ink"
                )}
                aria-label="Stacked layout"
                aria-pressed={layout === "stacked"}
              >
                <AlignJustify className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => updateSettings({ showNikkud: !settings.showNikkud })}
            className={cn(
              "rounded-full border px-2.5 py-1.5 font-hebrew text-[11px] transition",
              settings.showNikkud
                ? "border-gold/40 bg-gold/10 text-gold"
                : "border-line bg-surface text-muted hover:text-ink"
            )}
            aria-pressed={settings.showNikkud}
            title="Toggle Hebrew vowels"
          >
            ניקוד
          </button>
          <button
            type="button"
            onClick={() => updateSettings({ showTeamim: !settings.showTeamim })}
            className={cn(
              "hidden rounded-full border px-2.5 py-1.5 font-hebrew text-[11px] transition sm:block",
              settings.showTeamim
                ? "border-gold/40 bg-gold/10 text-gold"
                : "border-line bg-surface text-muted hover:text-ink"
            )}
            aria-pressed={settings.showTeamim}
            title="Toggle cantillation marks"
          >
            טעמים
          </button>

          <div className="flex items-center rounded-full border border-line bg-surface">
            <button
              type="button"
              onClick={() =>
                updateSettings({ fontSize: Math.max(15, settings.fontSize - 1) })
              }
              className="btn-icon h-7 w-7"
              aria-label="Decrease text size"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="min-w-5 text-center text-[10px] font-medium text-muted">
              {settings.fontSize}
            </span>
            <button
              type="button"
              onClick={() =>
                updateSettings({ fontSize: Math.min(26, settings.fontSize + 1) })
              }
              className="btn-icon h-7 w-7"
              aria-label="Increase text size"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setCommentaryOpen((open) => !open)}
            className={cn(
              "btn-ghost h-8 gap-1.5 px-3 py-1 text-[10px]",
              commentaryOpen && "border-gold/40 bg-gold/5 text-gold"
            )}
            aria-pressed={commentaryOpen}
          >
            <MessageSquareText className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Commentary</span>
            <span className="text-[9px] opacity-70">{commentary.groups.length}</span>
          </button>

          <button
            type="button"
            onClick={() => openNote(undefined)}
            className="btn-ghost h-8 gap-1.5 px-3 py-1 text-[10px]"
          >
            <NotebookPen className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Notes</span>
            {notesForRef.length > 0 && (
              <span className="text-[9px] text-gold">{notesForRef.length}</span>
            )}
          </button>

          <div className="ml-auto flex items-center gap-1">
            {text.prev && (
              <Link
                href={`/read/${encodeURIComponent(text.prev)}`}
                className="btn-icon h-8 w-8"
                aria-label={`Previous: ${text.prev}`}
                title={text.prev}
              >
                <ChevronLeft className="h-4 w-4" />
              </Link>
            )}
            {text.next && (
              <Link
                href={`/read/${encodeURIComponent(text.next)}`}
                className="btn-icon h-8 w-8"
                aria-label={`Next: ${text.next}`}
                title={text.next}
              >
                <ChevronRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden rounded-full bg-transparent">
          <div
            className="h-full bg-gold/60 transition-[width] duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div
        className={cn(
          "mt-6 grid gap-6",
          commentaryOpen && "xl:grid-cols-[minmax(0,1fr)_340px]"
        )}
      >
        <div className="min-w-0">
          <div
            className="reader-html"
            style={{ fontSize: `${settings.fontSize}px` }}
          >
            {text.segments.map((segment, index) => {
              const highlight = highlights.find(
                (item) => item.ref === text.ref && item.segment === index
              );
              const hasNote = notesForRef.some((note) => note.segment === index);
              return (
                <div
                  key={index}
                  id={`segment-${index}`}
                  className={cn(
                    "group relative scroll-mt-32 rounded-xl px-1.5 py-2.5 transition-colors sm:px-3 sm:py-3",
                    highlight && HIGHLIGHT_COLORS[highlight.color].wash
                  )}
                >
                  <div className="flex gap-2 sm:gap-3">
                    <div className="flex w-5 shrink-0 flex-col items-center pt-1.5">
                      <span className="text-[9px] font-semibold text-muted/60">
                        {segment.label}
                      </span>
                      {hasNote && (
                        <StickyNote className="mt-1 h-2.5 w-2.5 text-gold" />
                      )}
                    </div>
                    <div
                      className={cn(
                        "min-w-0 flex-1",
                        language === "both" &&
                          layout === "side" &&
                          "md:grid md:grid-cols-2 md:gap-6"
                      )}
                    >
                      {(language === "he" || language === "both") && segment.he && (
                        <div
                          className="hebrew-text text-ink"
                          style={{ fontSize: "1.06em" }}
                          dangerouslySetInnerHTML={{
                            __html: displayHebrew(
                              segment.he,
                              settings.showNikkud,
                              settings.showTeamim
                            ),
                          }}
                        />
                      )}
                      {(language === "en" || language === "both") && (
                        <div className="min-w-0">
                          {segment.en ? (
                            <div
                              className="font-serif leading-[1.75] text-muted"
                              style={{ fontSize: "0.98em" }}
                              dangerouslySetInnerHTML={{ __html: segment.en }}
                            />
                          ) : (
                            language === "en" && (
                              <div className="text-xs italic text-muted/60">
                                No English translation for this segment.
                              </div>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="absolute right-0.5 top-0.5 flex items-center gap-0.5 rounded-full border border-line bg-surface/95 px-1 py-0.5 opacity-0 shadow-sm transition group-hover:opacity-100 focus-within:opacity-100 max-sm:opacity-60">
                    {COLOR_KEYS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() =>
                          addHighlight({
                            ref: text.ref,
                            segment: index,
                            text: stripHtml(segment.he || segment.en).slice(0, 300),
                            color,
                          })
                        }
                        className={cn(
                          "h-3 w-3 rounded-full border border-white/60 transition hover:scale-125",
                          HIGHLIGHT_COLORS[color].dot
                        )}
                        aria-label={`Highlight in ${HIGHLIGHT_COLORS[color].label}`}
                        title={`Highlight in ${HIGHLIGHT_COLORS[color].label}`}
                      />
                    ))}
                    <button
                      type="button"
                      onClick={() => openNote(index)}
                      className="ml-0.5 rounded-full p-0.5 text-muted hover:text-gold"
                      aria-label="Add a note to this segment"
                      title="Add a note"
                    >
                      <StickyNote className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-5">
            {text.prev ? (
              <Link
                href={`/read/${encodeURIComponent(text.prev)}`}
                className="btn-ghost"
              >
                <ChevronLeft className="h-4 w-4" />
                {text.prev}
              </Link>
            ) : (
              <span />
            )}
            {text.sectionRef !== text.ref ? (
              <Link
                href={`/read/${encodeURIComponent(text.sectionRef)}`}
                className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted hover:text-gold"
              >
                Back to chapter
              </Link>
            ) : (
              <span className="text-[10px] text-muted">via Sefaria</span>
            )}
            {text.next ? (
              <Link
                href={`/read/${encodeURIComponent(text.next)}`}
                className="btn-ghost"
              >
                {text.next}
                <ChevronRight className="h-4 w-4" />
              </Link>
            ) : (
              <span />
            )}
          </div>

          <div className="mt-4 text-[10px] leading-5 text-muted/70">
            English: {text.versionTitle} · Hebrew: {text.heVersionTitle} · Texts
            from the open Sefaria library.
          </div>
        </div>

        {commentaryOpen && (
          <CommentaryPanel
            key={text.ref}
            commentary={commentary}
            onClose={() => setCommentaryOpen(false)}
            className="h-fit xl:sticky xl:top-[9.5rem]"
          />
        )}
      </div>

      <NotesPanel
        open={notesOpen}
        onClose={() => setNotesOpen(false)}
        reference={text.ref}
        title={text.title}
        category={text.topCategory}
        segment={noteSegment}
        notes={notesForRef}
      />
    </div>
  );
}
