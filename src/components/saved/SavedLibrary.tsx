"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Bookmark,
  Clock3,
  Download,
  Highlighter,
  NotebookPen,
  Pencil,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import type { Bookmark as BookmarkType, Note } from "@/lib/types";
import {
  clearHistory,
  deleteNote,
  removeBookmark,
  removeHighlight,
  upsertNote,
  useBookmarks,
  useHighlights,
  useHistory,
  useNotes,
} from "@/lib/store";
import { HIGHLIGHT_COLORS } from "@/lib/text";
import { EmptyState } from "@/components/ui/EmptyState";

type Tab = "bookmarks" | "notes" | "highlights" | "history";

function savedHref(ref: string): string {
  if (ref.startsWith("Chavruta: ")) {
    const pair = ref.slice("Chavruta: ".length);
    const [a, b] = pair.split(" | ");
    if (a && b) {
      return `/study?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}`;
    }
  }
  return `/read/${encodeURIComponent(ref)}`;
}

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

function dateLabel(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function matches(query: string, ...values: Array<string | undefined>): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  return values.some((value) => value?.toLowerCase().includes(q));
}

export function SavedLibrary() {
  const [tab, setTab] = useState<Tab>("bookmarks");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Note | null>(null);
  const [draft, setDraft] = useState("");

  const { items: bookmarks, ready: bookmarksReady } = useBookmarks();
  const { items: notes, ready: notesReady } = useNotes();
  const { items: highlights, ready: highlightsReady } = useHighlights();
  const { items: history, ready: historyReady } = useHistory();

  const q = query.trim();
  const filteredBookmarks = useMemo(
    () =>
      bookmarks.filter((item) =>
        matches(q, item.title, item.ref, item.heRef, item.category)
      ),
    [bookmarks, q]
  );
  const filteredNotes = useMemo(
    () => notes.filter((item) => matches(q, item.title, item.ref, item.body)),
    [notes, q]
  );
  const filteredHighlights = useMemo(
    () => highlights.filter((item) => matches(q, item.ref, item.text)),
    [highlights, q]
  );
  const filteredHistory = useMemo(
    () => history.filter((item) => matches(q, item.title, item.ref, item.heRef)),
    [history, q]
  );

  const tabs: Array<{ key: Tab; label: string; count: number; icon: typeof Bookmark }> = [
    { key: "bookmarks", label: "Bookmarks", count: bookmarks.length, icon: Bookmark },
    { key: "notes", label: "Notes", count: notes.length, icon: NotebookPen },
    { key: "highlights", label: "Highlights", count: highlights.length, icon: Highlighter },
    { key: "history", label: "History", count: history.length, icon: Clock3 },
  ];

  const activeItems =
    tab === "bookmarks"
      ? filteredBookmarks.length
      : tab === "notes"
        ? filteredNotes.length
        : tab === "highlights"
          ? filteredHighlights.length
          : filteredHistory.length;

  const exportLibrary = () => {
    const payload = JSON.stringify(
      { exportedAt: new Date().toISOString(), bookmarks, notes, highlights, history },
      null,
      2
    );
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "otzar-library.json";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tabs.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={cn(
                "group flex items-center gap-3 rounded-2xl border bg-surface p-4 text-left transition-all duration-200",
                tab === item.key
                  ? "border-gold/45 bg-gold/[0.055] shadow-card"
                  : "border-line hover:border-gold/25"
              )}
            >
              <span
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                  tab === item.key ? "bg-gold/15 text-gold" : "bg-surface2 text-muted"
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block font-serif text-2xl font-semibold leading-none text-ink">
                  {item.count}
                </span>
                <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                  {item.label}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition",
                tab === item.key
                  ? "bg-ink text-background shadow-sm"
                  : "bg-surface2/60 text-muted hover:text-ink"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter your library…"
              className="input h-9 pl-9 text-xs"
              aria-label="Filter saved items"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                aria-label="Clear filter"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={exportLibrary}
            className="btn-ghost h-9 shrink-0 px-3 py-1.5 text-xs"
            title="Download your saved library as JSON"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>

      <div className="mt-5">
        {tab === "bookmarks" &&
          (!bookmarksReady ? (
            <SkeletonList />
          ) : filteredBookmarks.length === 0 ? (
            <EmptyState
              icon={<Bookmark className="h-5 w-5" />}
              title={q ? "No bookmarks match." : "No bookmarks yet."}
              description={
                q
                  ? "Try a different filter, or clear it to see everything."
                  : "Tap the bookmark on any text and it will wait for you here."
              }
              action={
                !q ? (
                  <Link href="/library" className="btn-primary">
                    Find something to save
                  </Link>
                ) : undefined
              }
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {filteredBookmarks.map((item) => (
                <BookmarkCard
                  key={item.id}
                  item={item}
                  onRemove={() => removeBookmark(item.id)}
                />
              ))}
            </div>
          ))}

        {tab === "notes" &&
          (!notesReady ? (
            <SkeletonList />
          ) : filteredNotes.length === 0 ? (
            <EmptyState
              icon={<NotebookPen className="h-5 w-5" />}
              title={q ? "No notes match." : "No notes yet."}
              description={
                q
                  ? "Try a different filter."
                  : "Notes you add in the reader — or in the chavruta — appear here."
              }
              action={
                !q ? (
                  <Link href="/read/Genesis%201" className="btn-primary">
                    Open a text and write
                  </Link>
                ) : undefined
              }
            />
          ) : (
            <div className="space-y-3">
              {filteredNotes.map((note) => (
                <div
                  key={note.id}
                  className="rounded-2xl border border-line bg-surface p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="chip text-[10px]">{note.category}</span>
                        {note.segment !== undefined && (
                          <span className="text-[9px] font-semibold uppercase tracking-[0.1em] text-gold">
                            Segment {note.segment + 1}
                          </span>
                        )}
                      </div>
                      <Link
                        href={savedHref(note.ref)}
                        className="mt-2 block font-serif text-lg font-semibold text-ink hover:text-gold"
                      >
                        {note.title}
                      </Link>
                      <div className="text-[10px] text-muted">{note.ref}</div>
                    </div>
                    <div className="flex shrink-0 gap-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(note);
                          setDraft(note.body);
                        }}
                        className="btn-icon h-8 w-8"
                        aria-label="Edit note"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm("Delete this note?")) {
                            deleteNote(note.id);
                          }
                        }}
                        className="btn-icon h-8 w-8 hover:text-wine"
                        aria-label="Delete note"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {editing?.id === note.id ? (
                    <div className="mt-3">
                      <textarea
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        rows={4}
                        className="input text-sm leading-6"
                      />
                      <div className="mt-2 flex justify-end gap-2">
                        <button
                          type="button"
                          className="btn-ghost h-8 px-3 py-1 text-xs"
                          onClick={() => {
                            setEditing(null);
                            setDraft("");
                          }}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          className="btn-primary h-8 px-3 py-1 text-xs"
                          onClick={() => {
                            if (!draft.trim()) return;
                            upsertNote({
                              id: note.id,
                              ref: note.ref,
                              title: note.title,
                              body: draft.trim(),
                              category: note.category,
                              segment: note.segment,
                            });
                            setEditing(null);
                            setDraft("");
                          }}
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted">
                      {note.body}
                    </p>
                  )}

                  <div className="mt-2 text-[9px] text-muted/70">
                    Updated {dateLabel(note.updatedAt)}
                  </div>
                </div>
              ))}
            </div>
          ))}

        {tab === "highlights" &&
          (!highlightsReady ? (
            <SkeletonList />
          ) : filteredHighlights.length === 0 ? (
            <EmptyState
              icon={<Highlighter className="h-5 w-5" />}
              title={q ? "No highlights match." : "No highlights yet."}
              description={
                q
                  ? "Try a different filter."
                  : "Hover a verse in the reader and choose a colour. Your marks will gather here."
              }
            />
          ) : (
            <div className="space-y-2">
              {filteredHighlights.map((highlight) => (
                <div
                  key={highlight.id}
                  className={cn(
                    "flex items-start justify-between gap-4 rounded-xl border border-line bg-surface p-4",
                    HIGHLIGHT_COLORS[highlight.color].border
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "h-2.5 w-2.5 rounded-full",
                          HIGHLIGHT_COLORS[highlight.color].dot
                        )}
                      />
                      <Link
                        href={savedHref(highlight.ref)}
                        className="truncate text-xs font-medium text-ink hover:text-gold"
                      >
                        {highlight.ref}
                      </Link>
                    </div>
                    <p className="mt-2 line-clamp-3 font-hebrew text-sm leading-7 text-muted" dir="rtl">
                      {highlight.text}
                    </p>
                    <div className="mt-1 text-[9px] text-muted/70">
                      {HIGHLIGHT_COLORS[highlight.color].label} ·{" "}
                      {dateLabel(highlight.createdAt)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeHighlight(highlight.id)}
                    className="btn-icon h-8 w-8 shrink-0 hover:text-wine"
                    aria-label="Remove highlight"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ))}

        {tab === "history" &&
          (!historyReady ? (
            <SkeletonList />
          ) : filteredHistory.length === 0 ? (
            <EmptyState
              icon={<Clock3 className="h-5 w-5" />}
              title={q ? "No history matches." : "No reading history yet."}
              description={
                q
                  ? "Try a different filter."
                  : "Every text you open is remembered here, only in this browser."
              }
              action={
                !q ? (
                  <Link href="/library" className="btn-primary">
                    Start reading
                  </Link>
                ) : undefined
              }
            />
          ) : (
            <>
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                  {activeItems} visits
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Clear your reading history?")) {
                      clearHistory();
                    }
                  }}
                  className="text-[10px] font-medium text-wine hover:underline"
                >
                  Clear history
                </button>
              </div>
              <div className="overflow-hidden rounded-2xl border border-line bg-surface">
                {filteredHistory.map((entry, index) => (
                  <Link
                    key={entry.id}
                    href={savedHref(entry.ref)}
                    className={cn(
                      "group flex items-center gap-3 px-4 py-3 transition hover:bg-surface2/50",
                      index > 0 && "border-t border-line/70"
                    )}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface2 text-[10px] font-semibold text-gold">
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">
                        {entry.title}
                      </span>
                      <span className="block truncate text-[10px] text-muted">
                        {entry.ref} · {entry.category}
                      </span>
                    </span>
                    <span className="hidden shrink-0 font-hebrew text-xs text-muted sm:block" dir="rtl">
                      {entry.heRef}
                    </span>
                    <span className="shrink-0 text-[9px] text-muted/70">
                      {timeAgo(entry.viewedAt)}
                    </span>
                  </Link>
                ))}
              </div>
            </>
          ))}
      </div>
    </div>
  );
}

function BookmarkCard({
  item,
  onRemove,
}: {
  item: BookmarkType;
  onRemove: () => void;
}) {
  return (
    <div className="group relative flex flex-col rounded-2xl border border-line bg-surface p-5 transition-all duration-200 hover:border-gold/40 hover:shadow-card">
      <div className="flex items-start justify-between gap-3">
        <span className="chip text-[10px]">{item.category}</span>
        <button
          type="button"
          onClick={onRemove}
          className="btn-icon h-7 w-7 opacity-0 transition group-hover:opacity-100 hover:text-wine max-sm:opacity-100"
          aria-label="Remove bookmark"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
      <Link href={savedHref(item.ref)} className="mt-3 block">
        <span className="block font-serif text-xl font-semibold text-ink transition group-hover:text-gold">
          {item.title}
        </span>
        <span className="mt-0.5 block truncate text-[11px] text-muted">
          {item.ref}
        </span>
        <span className="mt-1 block truncate font-hebrew text-sm text-muted" dir="rtl">
          {item.heRef}
        </span>
      </Link>
      <div className="mt-4 flex items-center justify-between">
        <span className="text-[9px] text-muted/70">
          Saved {dateLabel(item.createdAt)}
        </span>
        <Link
          href={savedHref(item.ref)}
          className="text-[10px] font-semibold uppercase tracking-[0.1em] text-gold hover:text-ink"
        >
          Open →
        </Link>
      </div>
    </div>
  );
}

function SkeletonList() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {[0, 1, 2, 3].map((index) => (
        <div key={index} className="skeleton h-40 rounded-2xl" />
      ))}
    </div>
  );
}
