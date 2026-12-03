"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeftRight,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Check,
  Link2,
  NotebookPen,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { cn } from "@/lib/cn";
import type { LanguageMode, TextData } from "@/lib/types";
import { stripNikkud } from "@/lib/text";
import {
  STORE_KEYS,
  toggleBookmark,
  uid,
  useBookmarks,
  useStoredList,
} from "@/lib/store";
import { BookmarkButton } from "@/components/BookmarkButton";

interface ChavrutaNote {
  id: string;
  a: string;
  b: string;
  body: string;
  createdAt: number;
}

const PRESETS = [
  {
    label: "Creation",
    a: "Genesis 1",
    b: "Rashi on Genesis 1:1:1",
  },
  {
    label: "The Akedah",
    a: "Genesis 22",
    b: "Rashi on Genesis 22:1:1",
  },
  {
    label: "The Golden Rule",
    a: "Shabbat 31a",
    b: "Rashi on Shabbat 31a:1",
  },
  {
    label: "The Shema",
    a: "Deuteronomy 6",
    b: "Rashi on Deuteronomy 6:4:1",
  },
  {
    label: "Psalms",
    a: "Psalms 23",
    b: "Psalms 121",
  },
];

function RefPicker({
  value,
  accent,
  onSelect,
}: {
  value: string;
  accent: "gold" | "olive";
  onSelect: (ref: string) => void;
}) {
  const [q, setQ] = useState(value);
  const [open, setOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<
    Array<{ title: string; key: string; type: string }>
  >([]);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => setQ(value), [value]);

  useEffect(() => {
    if (q.trim().length < 2 || q === value) {
      setSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/name?q=${encodeURIComponent(q.trim())}`,
          { signal: controller.signal }
        );
        if (!response.ok) return;
        const data = (await response.json()) as {
          results?: Array<{ title: string; key: string; type: string }>;
        };
        setSuggestions(data.results || []);
        setOpen(true);
      } catch {
        // Ignore aborted lookups.
      }
    }, 220);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [q, value]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div ref={boxRef} className="relative">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const next = q.trim();
          if (!next) return;
          setOpen(false);
          onSelect(next);
        }}
        className="relative"
      >
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
        <input
          value={q}
          onChange={(event) => setQ(event.target.value)}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          placeholder="Enter a reference — Genesis 1, Berakhot 2a…"
          className={cn(
            "input h-10 pl-9 pr-16 text-xs",
            accent === "olive" && "focus:border-olive/60 focus:ring-olive/15"
          )}
          aria-label="Source reference"
        />
        <button
          type="submit"
          className={cn(
            "absolute right-1 top-1/2 -translate-y-1/2 rounded-lg px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] transition",
            accent === "gold"
              ? "bg-gold/10 text-gold hover:bg-gold/20"
              : "bg-olive/10 text-olive hover:bg-olive/20"
          )}
        >
          Open
        </button>
      </form>

      {open && suggestions.length > 0 && (
        <div className="absolute inset-x-0 top-[calc(100%+0.35rem)] z-40 max-h-64 overflow-y-auto rounded-xl border border-line bg-surface p-1.5 shadow-2xl">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion.key}
              type="button"
              onClick={() => {
                setQ(suggestion.title);
                setOpen(false);
                onSelect(suggestion.title);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-ink transition hover:bg-surface2"
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0 text-gold" />
              <span className="truncate">{suggestion.title}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SourcePane({
  label,
  accent,
  value,
  text,
  loading,
  error,
  language,
  setLanguage,
  showNikkud,
  setShowNikkud,
  onSelect,
}: {
  label: string;
  accent: "gold" | "olive";
  value: string;
  text: TextData | null;
  loading: boolean;
  error: string;
  language: LanguageMode;
  setLanguage: (mode: LanguageMode) => void;
  showNikkud: boolean;
  setShowNikkud: (value: boolean) => void;
  onSelect: (ref: string) => void;
}) {
  const hasEnglish =
    !!text &&
    text.segments.some((segment) => segment.en && segment.en.length > 0);

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
      <div className="border-b border-line p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span
            className={cn(
              "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em]",
              accent === "gold"
                ? "bg-gold/10 text-gold"
                : "bg-olive/10 text-olive"
            )}
          >
            <Users className="h-3 w-3" />
            {label}
          </span>
          {text && (
            <div className="flex items-center gap-0.5">
              <BookmarkButton
                reference={text.ref}
                title={text.title}
                heRef={text.heRef}
                category={text.topCategory}
                compact
              />
              <Link
                href={`/read/${encodeURIComponent(text.ref)}`}
                className="btn-icon h-8 w-8"
                aria-label="Open in the full reader"
                title="Open in the full reader"
              >
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>

        <RefPicker value={value} accent={accent} onSelect={onSelect} />

        {text && (
          <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate font-serif text-lg font-semibold leading-tight text-ink">
                {text.title}
              </div>
              <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
                <span className="font-hebrew text-sm text-gold" dir="rtl">
                  {text.heRef}
                </span>
                <span className="text-[10px] text-muted">{text.ref}</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <div className="flex rounded-full border border-line bg-surface p-0.5">
                {(
                  [
                    { value: "he", label: "עב" },
                    { value: "both", label: "Both" },
                    { value: "en", label: "EN" },
                  ] as Array<{ value: LanguageMode; label: string }>
                )
                  .filter((mode) => mode.value === "he" || hasEnglish)
                  .map((mode) => (
                    <button
                      key={mode.value}
                      type="button"
                      onClick={() => setLanguage(mode.value)}
                      className={cn(
                        "rounded-full px-2 py-1 text-[9px] font-semibold transition",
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
              <button
                type="button"
                onClick={() => setShowNikkud(!showNikkud)}
                className={cn(
                  "rounded-full border px-2 py-1 font-hebrew text-[10px] transition",
                  showNikkud
                    ? "border-gold/40 bg-gold/10 text-gold"
                    : "border-line text-muted hover:text-ink"
                )}
                aria-pressed={showNikkud}
                title="Toggle Hebrew vowels"
              >
                ניקוד
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="min-h-[240px] flex-1 overflow-y-auto px-4 py-4 lg:max-h-[58vh]">
        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton h-4 w-full" />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-wine/20 bg-wine/5 p-4 text-xs leading-5 text-wine">
            {error}
          </div>
        ) : text ? (
          <div className="space-y-4">
            {text.segments.map((segment, index) => (
              <div
                key={index}
                className="border-b border-line/50 pb-4 last:border-0 last:pb-0"
              >
                {(language === "he" || language === "both") && segment.he && (
                  <div
                    className="hebrew-text text-[16px] leading-8 text-ink"
                    dangerouslySetInnerHTML={{
                      __html: showNikkud ? segment.he : stripNikkud(segment.he),
                    }}
                  />
                )}
                {(language === "en" || language === "both") && segment.en && (
                  <div className="mt-1.5 font-serif text-sm leading-7 text-muted">
                    {segment.en}
                  </div>
                )}
              </div>
            ))}
            <div className="pt-1 text-[9px] text-muted/70">
              {text.versionTitle} · via Sefaria
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function Chavruta({
  initialA,
  initialB,
  initialTextA,
  initialTextB,
}: {
  initialA: string;
  initialB: string;
  initialTextA: TextData | null;
  initialTextB: TextData | null;
}) {
  const [refA, setRefA] = useState(initialA);
  const [refB, setRefB] = useState(initialB);
  const [textA, setTextA] = useState<TextData | null>(initialTextA);
  const [textB, setTextB] = useState<TextData | null>(initialTextB);
  const [loadingA, setLoadingA] = useState(false);
  const [loadingB, setLoadingB] = useState(false);
  const [errorA, setErrorA] = useState("");
  const [errorB, setErrorB] = useState("");
  const [languageA, setLanguageA] = useState<LanguageMode>("both");
  const [languageB, setLanguageB] = useState<LanguageMode>("both");
  const [nikkudA, setNikkudA] = useState(true);
  const [nikkudB, setNikkudB] = useState(true);
  const [activePane, setActivePane] = useState<"a" | "b">("a");
  const [copied, setCopied] = useState(false);
  const [noteBody, setNoteBody] = useState("");
  const { items: notes, update: updateNotes } = useStoredList<ChavrutaNote>(
    STORE_KEYS.chavruta
  );
  const { items: bookmarks } = useBookmarks();

  const pairNotes = notes.filter(
    (note) => note.a === refA && note.b === refB
  );
  const pairRef = `Chavruta: ${refA} | ${refB}`;
  const pairSaved = bookmarks.some((bookmark) => bookmark.ref === pairRef);

  const savePair = () => {
    toggleBookmark({
      ref: pairRef,
      title: `${textA?.title || refA} & ${textB?.title || refB}`,
      heRef: [textA?.heRef, textB?.heRef].filter(Boolean).join(" · "),
      category: "Chavruta",
    });
  };

  const load = async (which: "a" | "b", reference: string) => {
    const setLoading = which === "a" ? setLoadingA : setLoadingB;
    const setError = which === "a" ? setErrorA : setErrorB;
    const setText = which === "a" ? setTextA : setTextB;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(
        `/api/texts/${encodeURIComponent(reference)}`
      );
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(data.error || "That reference could not be opened.");
      }
      const data = (await response.json()) as TextData;
      setText(data);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "That reference could not be opened."
      );
    } finally {
      setLoading(false);
    }
  };

  const selectA = (reference: string) => {
    setRefA(reference);
    load("a", reference);
  };

  const selectB = (reference: string) => {
    setRefB(reference);
    load("b", reference);
  };

  const applyPair = (a: string, b: string) => {
    setRefA(a);
    setRefB(b);
    setActivePane("a");
    load("a", a);
    load("b", b);
    window.history.replaceState(
      null,
      "",
      `/study?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}`
    );
  };

  const swap = () => {
    applyPair(refB, refA);
  };

  const copyLink = async () => {
    const url = `${window.location.origin}/study?a=${encodeURIComponent(
      refA
    )}&b=${encodeURIComponent(refB)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard can be unavailable; the URL is still in the address bar.
    }
  };

  const addNote = () => {
    const body = noteBody.trim();
    if (!body) return;
    const note: ChavrutaNote = {
      id: uid(),
      a: refA,
      b: refB,
      body,
      createdAt: Date.now(),
    };
    updateNotes((previous) => [note, ...previous].slice(0, 200));
    setNoteBody("");
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-full border border-line bg-surface p-0.5 lg:hidden">
          <button
            type="button"
            onClick={() => setActivePane("a")}
            className={cn(
              "rounded-full px-3 py-1.5 text-[11px] font-semibold transition",
              activePane === "a"
                ? "bg-ink text-background"
                : "text-muted hover:text-ink"
            )}
          >
            Source A
          </button>
          <button
            type="button"
            onClick={() => setActivePane("b")}
            className={cn(
              "rounded-full px-3 py-1.5 text-[11px] font-semibold transition",
              activePane === "b"
                ? "bg-ink text-background"
                : "text-muted hover:text-ink"
            )}
          >
            Source B
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={swap} className="btn-ghost h-9 px-3 py-1.5 text-xs">
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Swap
          </button>
          <button
            type="button"
            onClick={copyLink}
            className="btn-ghost h-9 px-3 py-1.5 text-xs"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-olive" />
            ) : (
              <Link2 className="h-3.5 w-3.5" />
            )}
            {copied ? "Copied" : "Copy link"}
          </button>
          <button
            type="button"
            onClick={savePair}
            className={cn(
              "btn h-9 px-4 py-1.5 text-xs",
              pairSaved
                ? "border border-gold/40 bg-gold/10 text-gold"
                : "bg-ink text-background hover:bg-ink/90"
            )}
          >
            <Bookmark className="h-3.5 w-3.5" />
            {pairSaved ? "Pair saved" : "Save pair"}
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className={cn(activePane !== "a" && "hidden lg:block")}>
          <SourcePane
            label="Source A"
            accent="gold"
            value={refA}
            text={textA}
            loading={loadingA}
            error={errorA}
            language={languageA}
            setLanguage={setLanguageA}
            showNikkud={nikkudA}
            setShowNikkud={setNikkudA}
            onSelect={selectA}
          />
        </div>
        <div className={cn(activePane !== "b" && "hidden lg:block")}>
          <SourcePane
            label="Source B"
            accent="olive"
            value={refB}
            text={textB}
            loading={loadingB}
            error={errorB}
            language={languageB}
            setLanguage={setLanguageB}
            showNikkud={nikkudB}
            setShowNikkud={setNikkudB}
            onSelect={selectB}
          />
        </div>
      </div>

      <div className="mt-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
            Try a pair
          </span>
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPair(preset.a, preset.b)}
              className="chip hover:border-gold/40 hover:text-ink"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <section className="mt-8 rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-ink">
              <NotebookPen className="h-5 w-5 text-gold" />
              Chavruta notes
            </h2>
            <p className="mt-1 text-xs text-muted">
              A shared page for this pair — saved in your browser.
            </p>
          </div>
          <span className="chip text-[10px]">
            {pairNotes.length} {pairNotes.length === 1 ? "note" : "notes"}
          </span>
        </div>

        <div className="mt-4">
          <textarea
            value={noteBody}
            onChange={(event) => setNoteBody(event.target.value)}
            rows={3}
            placeholder="What is the question? Where does the argument turn? What do the two texts say to each other?"
            className="input min-h-[90px] resize-y text-sm leading-6"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <div className="text-[10px] text-muted">
              {refA} <span className="text-line">·</span> {refB}
            </div>
            <button
              type="button"
              onClick={addNote}
              disabled={!noteBody.trim()}
              className="btn-primary h-9 px-4 py-1.5 text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              Add note
            </button>
          </div>
        </div>

        {pairNotes.length > 0 && (
          <div className="mt-5 space-y-2">
            {pairNotes.map((note) => (
              <div
                key={note.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-line bg-surface2/35 p-3.5"
              >
                <div className="min-w-0">
                  <p className="whitespace-pre-wrap text-sm leading-6 text-ink">
                    {note.body}
                  </p>
                  <div className="mt-1.5 text-[9px] text-muted">
                    {new Date(note.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateNotes((previous) =>
                      previous.filter((item) => item.id !== note.id)
                    )
                  }
                  className="btn-icon h-7 w-7 shrink-0 hover:text-wine"
                  aria-label="Delete note"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
