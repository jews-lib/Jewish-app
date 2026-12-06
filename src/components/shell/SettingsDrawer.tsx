"use client";

import { useEffect } from "react";
import { Monitor, Moon, Sun, Trash2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  clearAllData,
  useBookmarks,
  useHighlights,
  useHistory,
  useNotes,
  useSettings,
} from "@/lib/store";
import type { LanguageMode, ThemeMode } from "@/lib/types";

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-start justify-between gap-4 py-3 text-left"
    >
      <span>
        <span className="block text-sm font-medium text-ink">{label}</span>
        {description && (
          <span className="mt-0.5 block text-xs leading-5 text-muted">{description}</span>
        )}
      </span>
      <span
        className={cn(
          "relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors",
          checked ? "bg-gold" : "bg-line"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-transform",
            checked ? "translate-x-[22px]" : "translate-x-0.5"
          )}
        />
      </span>
    </button>
  );
}

const THEMES: Array<{ value: ThemeMode; label: string; icon: typeof Sun }> = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

const LANGUAGES: Array<{ value: LanguageMode; label: string }> = [
  { value: "both", label: "Both" },
  { value: "he", label: "עברית" },
  { value: "en", label: "English" },
];

export function SettingsDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { settings, updateSettings } = useSettings();
  const { items: bookmarks } = useBookmarks();
  const { items: notes } = useNotes();
  const { items: highlights } = useHighlights();
  const { items: history } = useHistory();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-60">
      <button
        type="button"
        aria-label="Close settings"
        className="absolute inset-0 bg-ink/35 backdrop-blur-xs"
        onClick={onClose}
      />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-[400px] animate-fade-in flex-col overflow-y-auto bg-surface shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface/95 px-5 py-4 backdrop-blur-sm">
          <div>
            <div className="eyebrow">Preferences</div>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">Your reading room</h2>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close settings">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-8 p-5">
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Appearance
            </h3>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {THEMES.map((theme) => {
                const Icon = theme.icon;
                const active = settings.theme === theme.value;
                return (
                  <button
                    key={theme.value}
                    type="button"
                    onClick={() => updateSettings({ theme: theme.value })}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-xl border px-3 py-3 text-xs font-medium transition",
                      active
                        ? "border-gold/60 bg-gold/10 text-ink"
                        : "border-line bg-surface text-muted hover:border-gold/30 hover:text-ink"
                    )}
                  >
                    <Icon className={cn("h-4 w-4", active && "text-gold")} />
                    {theme.label}
                  </button>
                );
              })}
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                Reading size
              </h3>
              <span className="rounded-full bg-surface2 px-2 py-0.5 text-[11px] font-medium text-muted">
                {settings.fontSize}px
              </span>
            </div>
            <input
              type="range"
              min={15}
              max={26}
              step={1}
              value={settings.fontSize}
              onChange={(event) =>
                updateSettings({ fontSize: Number(event.target.value) })
              }
              className="mt-4 w-full accent-gold"
              aria-label="Reading font size"
            />
            <div className="mt-1 flex justify-between text-[10px] text-muted">
              <span>Aa</span>
              <span className="text-lg leading-none">Aa</span>
            </div>
          </section>

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Default text view
            </h3>
            <div className="mt-3 flex rounded-xl border border-line bg-surface p-1">
              {LANGUAGES.map((language) => (
                <button
                  key={language.value}
                  type="button"
                  onClick={() => updateSettings({ language: language.value })}
                  className={cn(
                    "flex-1 rounded-lg px-3 py-2 text-xs font-medium transition",
                    settings.language === language.value
                      ? "bg-ink text-background shadow-xs"
                      : "text-muted hover:text-ink"
                  )}
                >
                  {language.label}
                </button>
              ))}
            </div>
          </section>

          <section className="divide-y divide-line border-y border-line">
            <Toggle
              checked={settings.showNikkud}
              onChange={(next) => updateSettings({ showNikkud: next })}
              label="Hebrew vowels"
              description="Show nikkud in the reader and tikkun by default."
            />
            <Toggle
              checked={settings.showTeamim}
              onChange={(next) => updateSettings({ showTeamim: next })}
              label="Cantillation marks"
              description="Show te'amim in Torah and Tanakh text."
            />
          </section>

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Your library
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {[
                ["Bookmarks", bookmarks.length],
                ["Notes", notes.length],
                ["Highlights", highlights.length],
                ["History", history.length],
              ].map(([label, count]) => (
                <div
                  key={label}
                  className="rounded-xl border border-line bg-surface2/40 px-3 py-3"
                >
                  <div className="font-serif text-2xl font-semibold text-ink">{count}</div>
                  <div className="text-[11px] text-muted">{label}</div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm(
                    "Clear all bookmarks, notes, highlights, history, and preferences from this browser?"
                  )
                ) {
                  clearAllData();
                }
              }}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-wine/30 px-3 py-2.5 text-xs font-medium text-wine transition hover:bg-wine/5"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear local data
            </button>
            <p className="mt-2 text-center text-[10px] leading-4 text-muted">
              Everything is stored only in this browser. No account, no tracking.
            </p>
          </section>
        </div>
      </aside>
    </div>
  );
}
