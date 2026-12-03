import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronRight,
  LibraryBig,
  ScrollText,
  Sparkles,
} from "lucide-react";
import { getCalendar } from "@/lib/sefaria";
import { getLibrary, getLibraryStats } from "@/lib/library";
import { LEARNING_PATHS, quoteForDate } from "@/lib/recommendations";
import { aliyahLabel } from "@/lib/text";
import { cn } from "@/lib/cn";
import { ContinueReading } from "@/components/home/ContinueReading";
import { Recommendations } from "@/components/home/Recommendations";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { HebrewDate } from "@/components/HebrewDate";
import parshiyot from "@/data/parshiyot.json";
import type { CalendarData, CalendarItem } from "@/lib/types";

export const revalidate = 1800;

export const metadata = {
  title: "A living Jewish library",
  description:
    "Read Tanakh, Talmud, and commentary; open the tikkun; learn with a chavruta; and follow the daily page — all in one quiet place.",
};

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="font-serif text-2xl font-semibold text-ink">{value}</div>
      <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
        {label}
      </div>
    </div>
  );
}

function DailyCard({ item }: { item: CalendarItem }) {
  const external = !item.ref;
  const href = item.ref
    ? `/read/${encodeURIComponent(item.ref)}`
    : item.url
      ? `https://www.sefaria.org/${item.url}`
      : "/calendar";

  const inner = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gold/10 text-gold">
            <BookOpen className="h-4 w-4" />
          </span>
          <span className="truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
            {item.title}
          </span>
        </div>
        <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition group-hover:text-gold" />
      </div>
      <div className="mt-4 line-clamp-1 font-serif text-lg font-semibold text-ink">
        {item.displayValue || item.ref || "Open today's learning"}
      </div>
      <div className="mt-1 line-clamp-1 font-hebrew text-sm text-muted" dir="rtl">
        {item.heDisplayValue}
      </div>
    </>
  );

  const className =
    "group rounded-2xl border border-line bg-surface p-4 transition-all duration-300 ease-silk hover:-translate-y-0.5 hover:border-gold/40 hover:shadow-lift";

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {inner}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {inner}
    </Link>
  );
}

export default async function HomePage() {
  let calendar: CalendarData | null = null;
  try {
    calendar = await getCalendar();
  } catch {
    calendar = null;
  }

  const stats = getLibraryStats();
  const library = getLibrary();
  const quote = quoteForDate();
  const parsha = calendar?.items.find((item) => item.title === "Parashat Hashavua") || null;
  const daily = (calendar?.items || []).filter(
    (item) => item.title !== "Parashat Hashavua" && item.title !== "Haftarah"
  );

  const parshaStart = parsha?.ref?.split("-")[0] || "";
  const parshaInfo = parshaStart
    ? parshiyot.find((item) => item.ref.split("-")[0] === parshaStart)
    : null;
  const tikkunHref = parshaInfo
    ? `/tikkun?parsha=${parshaInfo.slug}`
    : "/tikkun";

  const topCategories = library.slice(0, 8);
  const accents = ["bg-gold", "bg-olive", "bg-wine", "bg-blue", "bg-gold", "bg-olive", "bg-wine", "bg-blue"];

  return (
    <div className="space-y-14">
      <section className="relative overflow-hidden rounded-[2rem] border border-line bg-surface shadow-card">
        <div className="absolute inset-0 bg-hero-glow" />
        <div className="absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgb(var(--c-gold)/0.18)_0.7px,transparent_0.7px)] [background-size:22px_22px]" />
        <div className="relative grid gap-10 p-6 sm:p-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:p-12">
          <div className="flex flex-col justify-center">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-gold" />
              <span className="eyebrow">Otzar · אוצר</span>
            </div>
            <h1 className="mt-5 max-w-2xl font-serif text-[2.9rem] font-semibold leading-[0.98] tracking-tight text-ink sm:text-6xl lg:text-[4.4rem]">
              A living library for{" "}
              <span className="italic text-gold">learning</span> and connection.
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-6 text-muted sm:text-base">
              Tanakh, Talmud, and centuries of commentary; a faithful tikkun;
              daily learning; and a chavruta beside you. One quiet place to
              open the page.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/library" className="btn-primary">
                Enter the library
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/tikkun" className="btn-ghost">
                <ScrollText className="h-4 w-4 text-gold" />
                Open the tikkun
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-9 gap-y-4">
              <Stat value={stats.books.toLocaleString()} label="books" />
              <Stat value={`${stats.tikkunPages}`} label="tikkun pages" />
              <Stat value={`${stats.parshiyot}`} label="parshiyot" />
              <Stat value="∞" label="conversations" />
            </div>
          </div>

          <div className="relative flex flex-col overflow-hidden rounded-[1.5rem] bg-ink p-6 text-background shadow-lift sm:p-7">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border border-gold/20" />
            <div className="pointer-events-none absolute -bottom-20 -left-12 h-48 w-48 rounded-full bg-gold/10 blur-2xl" />
            <div className="relative flex items-center justify-between gap-3">
              <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-soft">
                This week's parsha
              </span>
              <span className="rounded-full border border-background/15 px-2.5 py-1 font-hebrew text-[11px] text-background/70">
                פרשת השבוע
              </span>
            </div>

            {parsha ? (
              <>
                <div className="relative mt-7">
                  <div className="font-hebrew text-[3.4rem] leading-none text-background">
                    {parsha.heDisplayValue}
                  </div>
                  <div className="mt-2 font-serif text-3xl italic text-gold-soft">
                    {parsha.displayValue}
                  </div>
                  <p className="mt-4 line-clamp-3 text-sm leading-6 text-background/65">
                    {parsha.description}
                  </p>
                </div>
                <div className="relative mt-auto pt-6">
                  <div className="flex flex-wrap gap-1.5">
                    {(parsha.aliyot || []).slice(0, 7).map((aliyah, index) => (
                      <span
                        key={`${aliyah}-${index}`}
                        className="flex h-7 min-w-7 items-center justify-center rounded-full border border-background/15 px-1.5 font-hebrew text-[11px] text-background/65"
                        title={`Aliyah ${index + 1}`}
                      >
                        {aliyahLabel({ standard: index + 1 })}
                      </span>
                    ))}
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Link
                      href={`/read/${encodeURIComponent(parsha.ref)}`}
                      className="btn-gold flex-1"
                    >
                      Read the parsha
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href={tikkunHref}
                      className="btn border border-background/20 px-4 py-2.5 text-background hover:bg-background/10"
                    >
                      <ScrollText className="h-4 w-4" />
                      Tikkun
                    </Link>
                  </div>
                </div>
              </>
            ) : (
              <div className="relative mt-7 flex flex-1 flex-col justify-between">
                <div>
                  <div className="font-hebrew text-5xl leading-none text-background/90">
                    פרשת השבוע
                  </div>
                  <p className="mt-4 text-sm leading-6 text-background/65">
                    Open the daily page for this week's reading, aliyot, and
                    the rhythm of learning.
                  </p>
                </div>
                <Link href="/calendar" className="btn-gold mt-6">
                  Open the weekly calendar
                  <CalendarDays className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <section>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="eyebrow mb-2">Today</div>
            <h2 className="font-serif text-3xl font-semibold leading-tight text-ink sm:text-[2rem]">
              The daily page
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
              A little of everything, every day — from the weekly parsha to
              daf yomi, Mishnah, and Rambam.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <HebrewDate className="text-right" showEnglish={false} />
            <Link href="/calendar" className="btn-ghost">
              Full calendar
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {daily.length > 0 ? (
            daily.slice(0, 6).map((item) => (
              <DailyCard key={`${item.title}-${item.ref || item.url}`} item={item} />
            ))
          ) : (
            <div className="col-span-full rounded-2xl border border-dashed border-line bg-surface/60 p-8 text-center text-sm text-muted">
              The daily learning page is resting. You can still open the{" "}
              <Link href="/library" className="font-medium text-gold hover:underline">
                library
              </Link>{" "}
              or the{" "}
              <Link href="/tikkun" className="font-medium text-gold hover:underline">
                tikkun
              </Link>
              .
            </div>
          )}
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="relative overflow-hidden rounded-2xl border border-line bg-surface2/45 p-6">
            <div className="absolute right-5 top-5 font-serif text-6xl leading-none text-gold/15">
              ”
            </div>
            <div className="eyebrow">A word to carry</div>
            <p className="mt-3 max-w-xl font-hebrew text-2xl leading-relaxed text-ink" dir="rtl">
              {quote.he}
            </p>
            <p className="mt-3 max-w-xl font-serif text-lg italic leading-7 text-muted">
              “{quote.en}”
            </p>
            <Link
              href={`/read/${encodeURIComponent(quote.ref)}`}
              className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold hover:text-ink"
            >
              {quote.source}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/study"
              className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 transition hover:border-gold/40 hover:shadow-lift"
            >
              <LibraryBig className="h-5 w-5 text-olive" />
              <div>
                <div className="font-serif text-lg font-semibold text-ink">Chavruta</div>
                <div className="mt-1 text-[11px] leading-5 text-muted">
                  Two texts, side by side.
                </div>
              </div>
            </Link>
            <Link
              href="/discover"
              className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 transition hover:border-gold/40 hover:shadow-lift"
            >
              <Sparkles className="h-5 w-5 text-gold" />
              <div>
                <div className="font-serif text-lg font-semibold text-ink">Discover</div>
                <div className="mt-1 text-[11px] leading-5 text-muted">
                  Paths, collections, and serendipity.
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-10 xl:grid-cols-[1.05fr_0.95fr]">
        <ContinueReading />
        <Recommendations />
      </div>

      <section>
        <SectionHeading
          eyebrow="The library"
          title="Every shelf, open"
          description="From the five books of Moses to the responsa of the modern era — browse by category or follow a path."
          action={{ href: "/library", label: "Browse all" }}
        />
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {topCategories.map((category, index) => {
            const sampleBooks =
              category.books.length > 0
                ? category.books
                : category.children.flatMap((child) => child.books);
            return (
              <Link
                key={category.slug}
                href={`/library/${category.slug}`}
                className="group flex flex-col rounded-2xl border border-line bg-surface p-5 transition-all duration-300 ease-silk hover:-translate-y-0.5 hover:border-gold/40 hover:shadow-lift"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-hebrew text-base text-muted" dir="rtl">
                    {category.heTitle}
                  </span>
                  <span
                    className={cn(
                      "mt-1 h-2 w-2 rounded-full opacity-70",
                      accents[index % accents.length]
                    )}
                  />
                </div>
                <h3 className="mt-3 font-serif text-xl font-semibold text-ink">
                  {category.title}
                </h3>
                <div className="mt-1 text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
                  {category.count.toLocaleString()} books
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {sampleBooks.slice(0, 2).map((book) => (
                    <span
                      key={book.title}
                      className="max-w-full truncate rounded-full bg-surface2/70 px-2.5 py-1 text-[10px] text-muted"
                    >
                      {book.title}
                    </span>
                  ))}
                </div>
                <div className="mt-auto flex items-center gap-1 pt-5 text-[11px] font-medium text-muted transition group-hover:text-gold">
                  Explore
                  <ArrowRight className="h-3 w-3" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section>
        <SectionHeading
          eyebrow="A way in"
          title="Learning paths"
          description="Seven-day journeys through a book, a theme, or a practice. Start anywhere."
          action={{ href: "/discover", label: "All paths" }}
        />
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {LEARNING_PATHS.slice(0, 3).map((path) => (
            <div key={path.id} className="flex flex-col rounded-2xl border border-line bg-surface p-5">
              <div className="flex items-center justify-between">
                <span className="eyebrow">{path.days.length} days</span>
                <span className="font-hebrew text-sm text-muted" dir="rtl">
                  {path.he}
                </span>
              </div>
              <h3 className="mt-3 font-serif text-xl font-semibold text-ink">{path.title}</h3>
              <p className="mt-2 text-xs leading-5 text-muted">{path.description}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {path.days.map((day, index) => (
                  <Link
                    key={day.ref}
                    href={`/read/${encodeURIComponent(day.ref)}`}
                    title={`${day.label}: ${day.ref}`}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-line text-[10px] font-semibold text-muted transition hover:border-gold/50 hover:bg-gold/10 hover:text-ink"
                  >
                    {index + 1}
                  </Link>
                ))}
              </div>
              <Link
                href={`/read/${encodeURIComponent(path.days[0].ref)}`}
                className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold hover:text-ink"
              >
                Begin the path
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      <footer className="flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-[11px] text-muted sm:flex-row">
        <span>
          Otzar is a reading room built on the open{" "}
          <a
            href="https://www.sefaria.org"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-gold hover:underline"
          >
            Sefaria
          </a>{" "}
          library.
        </span>
        <span>Tikkun layout from tikkun.io · Made for learning.</span>
      </footer>
    </div>
  );
}
