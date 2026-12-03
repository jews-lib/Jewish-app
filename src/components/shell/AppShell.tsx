"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bookmark,
  CalendarDays,
  Compass,
  Home,
  LibraryBig,
  Menu,
  Moon,
  Search,
  Settings2,
  ScrollText,
  Sun,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";
import {
  useApplyTheme,
  useBookmarks,
  useSettings,
} from "@/lib/store";
import { formatEnglishHebrewDate, formatGregorianDate, formatHebrewDate } from "@/lib/text";
import { Logo } from "@/components/Logo";
import { CommandPalette } from "@/components/shell/CommandPalette";
import { SettingsDrawer } from "@/components/shell/SettingsDrawer";

interface NavItem {
  href: string;
  label: string;
  he: string;
  icon: LucideIcon;
  exact?: boolean;
}

const NAV_GROUPS: Array<{ title: string; items: NavItem[] }> = [
  {
    title: "Study",
    items: [
      { href: "/", label: "Home", he: "בית", icon: Home, exact: true },
      { href: "/library", label: "Library", he: "ספרייה", icon: LibraryBig },
      { href: "/search", label: "Search", he: "חיפוש", icon: Search },
      { href: "/study", label: "Chavruta", he: "חברותא", icon: Users },
    ],
  },
  {
    title: "Practice",
    items: [
      { href: "/tikkun", label: "Tikkun", he: "תיקון", icon: ScrollText },
      { href: "/calendar", label: "Daily", he: "היום", icon: CalendarDays },
      { href: "/discover", label: "Discover", he: "גילוי", icon: Compass },
      { href: "/saved", label: "Saved", he: "שמור", icon: Bookmark },
    ],
  },
];

const MOBILE_NAV: NavItem[] = [
  { href: "/", label: "Home", he: "בית", icon: Home, exact: true },
  { href: "/library", label: "Library", he: "ספרייה", icon: LibraryBig },
  { href: "/tikkun", label: "Tikkun", he: "תיקון", icon: ScrollText },
  { href: "/search", label: "Search", he: "חיפוש", icon: Search },
  { href: "/saved", label: "Saved", he: "שמור", icon: Bookmark },
];

function isActive(pathname: string, item: NavItem): boolean {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function NavGroups({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="space-y-6">
      {NAV_GROUPS.map((group) => (
        <div key={group.title}>
          <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-muted/70">
            {group.title}
          </div>
          <div className="space-y-1">
            {group.items.map((item) => {
              const active = isActive(pathname, item);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn("nav-link group", active && "nav-link-active")}
                >
                  <Icon
                    className={cn(
                      "nav-icon h-[18px] w-[18px] text-muted transition-colors group-hover:text-gold",
                      active && "text-gold"
                    )}
                    strokeWidth={1.8}
                  />
                  <span className="flex-1">{item.label}</span>
                  <span
                    className={cn(
                      "font-hebrew text-xs text-muted/60 transition-opacity",
                      active ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                    )}
                    dir="rtl"
                  >
                    {item.he}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

function TodayCard() {
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);

  return (
    <div className="mx-4 mb-5 rounded-2xl border border-line bg-surface2/50 p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="eyebrow">Today</div>
          {today ? (
            <>
              <div className="mt-1.5 truncate font-hebrew text-xl leading-tight text-ink">
                {formatHebrewDate(today)}
              </div>
              <div className="mt-1 text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
                {formatEnglishHebrewDate(today)}
              </div>
              <div className="mt-0.5 text-[11px] text-muted/80">
                {formatGregorianDate(today, false)}
              </div>
            </>
          ) : (
            <div className="mt-2 space-y-2">
              <div className="skeleton h-6 w-28" />
              <div className="skeleton h-3 w-20" />
            </div>
          )}
        </div>
        <Link
          href="/calendar"
          className="btn-icon -mr-1 -mt-1 shrink-0"
          aria-label="Open daily learning"
        >
          <CalendarDays className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { settings, ready, updateSettings } = useSettings();
  const { items: bookmarks } = useBookmarks();
  const [isDark, setIsDark] = useState(false);
  const [isMac, setIsMac] = useState(false);

  useApplyTheme(settings.theme, ready);

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad|iPod/.test(navigator.userAgent));
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () =>
      setIsDark(
        settings.theme === "dark" ||
          (settings.theme === "system" && media.matches)
      );
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [settings.theme]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
      if (event.key === "Escape") {
        setPaletteOpen(false);
        setSettingsOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const dark = isDark;

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[276px] flex-col border-r border-line bg-surface/75 backdrop-blur-xl lg:flex">
        <div className="px-5 pb-5 pt-6">
          <Link href="/" className="flex items-center gap-3">
            <Logo className="h-11 w-11" />
            <div>
              <div className="font-serif text-[26px] font-semibold leading-none tracking-tight text-ink">
                Otzar
              </div>
              <div className="mt-1 text-[9px] font-semibold uppercase tracking-[0.3em] text-gold">
                אוצר · a living library
              </div>
            </div>
          </Link>
        </div>

        <TodayCard />

        <div className="flex-1 overflow-y-auto px-3 pb-4">
          <NavGroups />
        </div>

        <div className="border-t border-line p-4">
          <Link
            href="/read/Mishnah%20Avot%201:2"
            className="group block rounded-2xl bg-ink p-4 text-background transition-transform duration-300 ease-silk hover:-translate-y-0.5"
          >
            <div className="text-[9px] font-semibold uppercase tracking-[0.24em] text-gold-soft">
              A thought for the day
            </div>
            <p className="mt-2 font-serif text-[15px] italic leading-5 text-background/90">
              “The world stands on three things: Torah, worship, and acts of
              loving-kindness.”
            </p>
            <div className="mt-2 text-[10px] font-medium uppercase tracking-[0.16em] text-background/50 group-hover:text-gold-soft">
              Mishnah Avot 1:2 →
            </div>
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-muted/80">
            <span>Texts from Sefaria</span>
            <span className="text-line">·</span>
            <span>Tikkun data from tikkun.io</span>
          </div>
        </div>
      </aside>

      <div className="lg:pl-[276px]">
        <header className="sticky top-0 z-30 border-b border-line/80 bg-background/80 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-10">
            <button
              type="button"
              className="btn-icon -ml-1 lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/" className="flex items-center gap-2 lg:hidden">
              <Logo className="h-8 w-8" />
              <span className="font-serif text-xl font-semibold text-ink">Otzar</span>
            </Link>
            <div className="hidden items-center gap-2 text-xs font-medium text-muted lg:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-olive" />
              A quiet place to learn
            </div>

            <div className="ml-auto flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                className="mr-1 hidden items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-2 text-xs font-medium text-muted transition hover:border-gold/40 hover:text-ink sm:flex"
              >
                <Search className="h-3.5 w-3.5" />
                <span>Search the library</span>
                <kbd className="ml-1 rounded-md border border-line bg-surface2 px-1.5 py-0.5 font-sans text-[10px] text-muted">
                  {isMac ? "⌘K" : "Ctrl K"}
                </kbd>
              </button>
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                className="btn-icon sm:hidden"
                aria-label="Search"
              >
                <Search className="h-[18px] w-[18px]" />
              </button>
              <Link
                href="/saved"
                className="btn-icon relative"
                aria-label="Saved items"
              >
                <Bookmark className="h-[18px] w-[18px]" />
                {bookmarks.length > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[9px] font-bold text-white">
                    {bookmarks.length > 9 ? "9+" : bookmarks.length}
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={() => updateSettings({ theme: dark ? "light" : "dark" })}
                className="btn-icon"
                aria-label="Toggle color theme"
              >
                {dark ? (
                  <Sun className="h-[18px] w-[18px]" />
                ) : (
                  <Moon className="h-[18px] w-[18px]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="btn-icon"
                aria-label="Open settings"
              >
                <Settings2 className="h-[18px] w-[18px]" />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-16">
          {children}
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <div className="grid grid-cols-5">
          {MOBILE_NAV.map((item) => {
            const active = isActive(pathname, item);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors",
                  active ? "text-gold" : "text-muted hover:text-ink"
                )}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.2 : 1.8} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-ink/30 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-[300px] max-w-[86vw] animate-fade-in flex-col overflow-y-auto bg-surface shadow-2xl">
            <div className="flex items-center justify-between px-5 pb-4 pt-5">
              <Link href="/" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}>
                <Logo className="h-10 w-10" />
                <div>
                  <div className="font-serif text-2xl font-semibold leading-none text-ink">Otzar</div>
                  <div className="mt-1 text-[9px] uppercase tracking-[0.28em] text-gold">אוצר</div>
                </div>
              </Link>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <TodayCard />
            <div className="flex-1 px-3 pb-8">
              <NavGroups onNavigate={() => setMobileOpen(false)} />
            </div>
            <div className="border-t border-line px-5 py-4 text-[10px] text-muted">
              Texts from Sefaria · Tikkun data from tikkun.io
            </div>
          </div>
        </div>
      )}

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <SettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
