"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  Bookmark,
  Highlight,
  HistoryEntry,
  Note,
  Settings,
  ThemeMode,
} from "./types";

export const STORE_KEYS = {
  bookmarks: "otzar:bookmarks",
  notes: "otzar:notes",
  highlights: "otzar:highlights",
  history: "otzar:history",
  settings: "otzar:settings",
  searches: "otzar:searches",
  chavruta: "otzar:chavruta-notes",
} as const;

export const DEFAULT_SETTINGS: Settings = {
  theme: "light",
  fontSize: 18,
  language: "both",
  showNikkud: true,
  showTeamim: true,
};

const ALL_KEYS = Object.values(STORE_KEYS);

function canUseStorage(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return !!window.localStorage;
  } catch {
    // Access can throw when storage is blocked by the browser or an embed.
    return false;
  }
}

export function readStore<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStore<T>(key: string, value: T): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable in private browsing; fail quietly.
  }
}

function notify(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("otzar:store"));
}

export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function toggleBookmark(input: {
  ref: string;
  title: string;
  heRef: string;
  category: string;
}): boolean {
  const list = readStore<Bookmark[]>(STORE_KEYS.bookmarks, []);
  const existing = list.findIndex((bookmark) => bookmark.ref === input.ref);
  if (existing >= 0) {
    list.splice(existing, 1);
    writeStore(STORE_KEYS.bookmarks, list);
    notify();
    return false;
  }
  list.unshift({
    id: uid(),
    ref: input.ref,
    title: input.title,
    heRef: input.heRef,
    category: input.category,
    createdAt: Date.now(),
  });
  writeStore(STORE_KEYS.bookmarks, list.slice(0, 300));
  notify();
  return true;
}

export function isBookmarked(ref: string): boolean {
  return readStore<Bookmark[]>(STORE_KEYS.bookmarks, []).some(
    (bookmark) => bookmark.ref === ref
  );
}

export function removeBookmark(id: string): void {
  writeStore(
    STORE_KEYS.bookmarks,
    readStore<Bookmark[]>(STORE_KEYS.bookmarks, []).filter(
      (bookmark) => bookmark.id !== id
    )
  );
  notify();
}

export function addHistory(input: {
  ref: string;
  title: string;
  heRef: string;
  category: string;
}): void {
  const list = readStore<HistoryEntry[]>(STORE_KEYS.history, []);
  const without = list.filter((entry) => entry.ref !== input.ref);
  without.unshift({
    id: uid(),
    ref: input.ref,
    title: input.title,
    heRef: input.heRef,
    category: input.category,
    viewedAt: Date.now(),
  });
  writeStore(STORE_KEYS.history, without.slice(0, 60));
  notify();
}

export function clearHistory(): void {
  writeStore(STORE_KEYS.history, []);
  notify();
}

export function upsertNote(input: {
  id?: string;
  ref: string;
  title: string;
  body: string;
  category?: string;
  segment?: number;
}): Note {
  const list = readStore<Note[]>(STORE_KEYS.notes, []);
  const now = Date.now();
  if (input.id) {
    const index = list.findIndex((note) => note.id === input.id);
    if (index >= 0) {
      const updated: Note = {
        ...list[index],
        ref: input.ref,
        title: input.title,
        body: input.body,
        category: input.category || list[index].category || "Library",
        segment:
          input.segment === undefined ? list[index].segment : input.segment,
        updatedAt: now,
      };
      list[index] = updated;
      writeStore(STORE_KEYS.notes, list);
      notify();
      return updated;
    }
  }
  const note: Note = {
    id: uid(),
    ref: input.ref,
    title: input.title,
    body: input.body,
    category: input.category || "Library",
    segment: input.segment,
    createdAt: now,
    updatedAt: now,
  };
  list.unshift(note);
  writeStore(STORE_KEYS.notes, list);
  notify();
  return note;
}

export function deleteNote(id: string): void {
  writeStore(
    STORE_KEYS.notes,
    readStore<Note[]>(STORE_KEYS.notes, []).filter((note) => note.id !== id)
  );
  notify();
}

export function addHighlight(input: {
  ref: string;
  segment: number;
  text: string;
  color: Highlight["color"];
}): void {
  const list = readStore<Highlight[]>(STORE_KEYS.highlights, []);
  const existing = list.findIndex(
    (highlight) =>
      highlight.ref === input.ref && highlight.segment === input.segment
  );
  if (existing >= 0) {
    if (list[existing].color === input.color) {
      list.splice(existing, 1);
    } else {
      list[existing] = { ...list[existing], ...input };
    }
  } else {
    list.unshift({
      id: uid(),
      ...input,
      createdAt: Date.now(),
    });
  }
  writeStore(STORE_KEYS.highlights, list.slice(0, 1000));
  notify();
}

export function removeHighlight(id: string): void {
  writeStore(
    STORE_KEYS.highlights,
    readStore<Highlight[]>(STORE_KEYS.highlights, []).filter(
      (highlight) => highlight.id !== id
    )
  );
  notify();
}

export function rememberSearch(query: string): void {
  const q = query.trim();
  if (!q) return;
  const list = readStore<string[]>(STORE_KEYS.searches, []);
  const next = [q, ...list.filter((item) => item !== q)].slice(0, 8);
  writeStore(STORE_KEYS.searches, next);
  notify();
}

export function clearAllData(): void {
  if (!canUseStorage()) return;
  for (const key of ALL_KEYS) window.localStorage.removeItem(key);
  notify();
}

export function useStoredList<T>(key: string) {
  const [items, setItems] = useState<T[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(readStore<T[]>(key, []));
    setReady(true);
    const sync = () => setItems(readStore<T[]>(key, []));
    window.addEventListener("otzar:store", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("otzar:store", sync);
      window.removeEventListener("storage", sync);
    };
  }, [key]);

  const update = useCallback(
    (next: T[] | ((previous: T[]) => T[])) => {
      setItems((previous) => {
        const value =
          typeof next === "function"
            ? (next as (previous: T[]) => T[])(previous)
            : next;
        writeStore(key, value);
        queueMicrotask(notify);
        return value;
      });
    },
    [key]
  );

  return { items, ready, update };
}

export function useStoredObject<T extends object>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = readStore<Partial<T>>(key, {});
    setValue({ ...initial, ...stored });
    setReady(true);
    const sync = () => {
      const next = readStore<Partial<T>>(key, {});
      setValue({ ...initial, ...next });
    };
    window.addEventListener("otzar:store", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("otzar:store", sync);
      window.removeEventListener("storage", sync);
    };
    // `initial` is a constant default object in every caller.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const update = useCallback(
    (patch: Partial<T> | ((previous: T) => T)) => {
      setValue((previous) => {
        const next =
          typeof patch === "function"
            ? (patch as (previous: T) => T)(previous)
            : { ...previous, ...patch };
        writeStore(key, next);
        queueMicrotask(notify);
        return next;
      });
    },
    [key]
  );

  return { value, ready, update };
}

export function useSettings() {
  const { value, ready, update } = useStoredObject<Settings>(
    STORE_KEYS.settings,
    DEFAULT_SETTINGS
  );
  return { settings: value, ready, updateSettings: update };
}

export function useApplyTheme(theme: ThemeMode, enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark =
        theme === "dark" || (theme === "system" && media.matches);
      document.documentElement.classList.toggle("dark", dark);
    };
    apply();
    if (theme === "system") {
      media.addEventListener("change", apply);
      return () => media.removeEventListener("change", apply);
    }
    return undefined;
  }, [theme, enabled]);
}

export function useBookmarks() {
  return useStoredList<Bookmark>(STORE_KEYS.bookmarks);
}

export function useNotes() {
  return useStoredList<Note>(STORE_KEYS.notes);
}

export function useHighlights() {
  return useStoredList<Highlight>(STORE_KEYS.highlights);
}

export function useHistory() {
  return useStoredList<HistoryEntry>(STORE_KEYS.history);
}

export function useSearches() {
  return useStoredList<string>(STORE_KEYS.searches);
}
