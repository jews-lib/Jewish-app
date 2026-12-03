import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ScrollText,
  Sparkles,
  Sun,
} from "lucide-react";
import { getCalendar, SefariaError } from "@/lib/sefaria";
import { getHebcalMonth } from "@/lib/hebcal";
import { findParshaByRef } from "@/lib/tikkun";
import {
  aliyahLabel,
  formatEnglishHebrewDate,
  formatGregorianDate,
  formatHebrewDate,
  getHebrewDateParts,
  getMonthMatrix,
  parseISODate,
  sameDay,
  toISODate,
} from "@/lib/text";
import { cn } from "@/lib/cn";
import type { CalendarData, CalendarItem, HebcalEvent } from "@/lib/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { HebrewDate } from "@/components/HebrewDate";

export const revalidate = 1800;

export const metadata = {
  title: "Daily learning",
  description:
    "Today's parsha, daf yomi, Mishnah, and Rambam, with the Hebrew month, holidays, and the weekly tikkun.",
};

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${`${date.getMonth() + 1}`.padStart(2, "0")}`;
}

function monthLabel(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(date);
}

function shiftMonth(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1, 12);
}

function DailyRow({ item }: { item: CalendarItem }) {
  const href = item.ref
    ? `/read/${encodeURIComponent(item.ref)}`
    : item.url
      ? `https://www.sefaria.org/${item.url}`
      : "/calendar";
  const external = !item.ref;

  const inner = (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface2 text-gold">
        <BookOpen className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">
          {item.title}
        </span>
        <span className="mt-0.5 block truncate font-serif text-base font-semibold text-ink">
          {item.displayValue || item.ref}
        </span>
        <span className="block truncate font-hebrew text-xs text-muted" dir="rtl">
          {item.heDisplayValue}
        </span>
      </span>
      <ArrowRight className="h-4 w-4 shrink-0 text-muted transition group-hover:text-gold" />
    </>
  );

  const className =
    "group flex items-center gap-3 rounded-xl border border-line bg-surface px-3.5 py-3 transition hover:border-gold/40 hover:bg-surface2/30";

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

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const { month: monthParam } = await searchParams;
  const today = new Date();

  let year = today.getFullYear();
  let monthIndex = today.getMonth();
  const parsed = monthParam?.match(/^(\d{4})-(\d{2})$/);
  if (parsed) {
    const candidate = new Date(Number(parsed[1]), Number(parsed[2]) - 1, 1, 12);
    if (!Number.isNaN(candidate.getTime())) {
      year = candidate.getFullYear();
      monthIndex = candidate.getMonth();
    }
  }

  const firstOfMonth = new Date(year, monthIndex, 1, 12);
  const prevMonth = shiftMonth(firstOfMonth, -1);
  const nextMonth = shiftMonth(firstOfMonth, 1);
  const matrix = getMonthMatrix(year, monthIndex);

  const [calendarResult, hebcal] = await Promise.all([
    getCalendar().catch((error) => error as SefariaError),
    getHebcalMonth(year, monthIndex + 1),
  ]);

  const calendar: CalendarData | null =
    calendarResult instanceof Error ? null : calendarResult;
  const calendarError = calendarResult instanceof Error;

  const parsha =
    calendar?.items.find((item) => item.title === "Parashat Hashavua") || null;
  const haftarah =
    calendar?.items.find((item) => item.title === "Haftarah") || null;
  const daily =
    calendar?.items.filter(
      (item) => item.title !== "Parashat Hashavua" && item.title !== "Haftarah"
    ) || [];
  const parshaInfo = parsha ? findParshaByRef(parsha.ref) : null;

  const eventsByDate = new Map<string, HebcalEvent[]>();
  for (const event of hebcal.items) {
    const list = eventsByDate.get(event.date) || [];
    list.push(event);
    eventsByDate.set(event.date, list);
  }

  const holidays = hebcal.items.filter(
    (event) => event.category === "holiday"
  );
  const monthHebrew = formatHebrewDate(new Date(year, monthIndex, 15, 12), false);

  return (
    <div>
      <PageHeader
        eyebrow="Daily · היום"
        title="The rhythm of the week."
        heTitle="לוח השנה"
        description="Today's learning, the weekly parsha with its aliyot, and the shape of the Hebrew month — all in one place."
        actions={
          <>
            <Link href="/tikkun" className="btn-ghost">
              <ScrollText className="h-4 w-4" />
              The tikkun
            </Link>
            <Link href="/discover" className="btn-primary">
              <Sparkles className="h-4 w-4" />
              Learn something new
            </Link>
          </>
        }
      />

      <section className="relative overflow-hidden rounded-[2rem] border border-line bg-surface shadow-card">
        <div className="absolute inset-0 bg-hero-glow" />
        <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[0.9fr_1.1fr] lg:p-10">
          <div className="flex flex-col justify-center">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
              <Sun className="h-3.5 w-3.5" />
              Today
            </div>
            <div className="mt-3">
              <HebrewDate showEnglish={false} showGregorian={false} />
            </div>
            <div className="mt-1 text-xs text-muted">
              {formatGregorianDate(today)} · {formatEnglishHebrewDate(today)}
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/tikkun" className="btn-primary">
                <ScrollText className="h-4 w-4" />
                This week's tikkun
              </Link>
              <Link href="/read/Genesis%201" className="btn-ghost">
                <BookOpen className="h-4 w-4" />
                Open a text
              </Link>
            </div>
          </div>

          {parsha ? (
            <div className="rounded-2xl border border-gold/20 bg-ink p-5 text-background sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-gold-soft">
                  Parashat Hashavua
                </span>
                <span className="font-hebrew text-[10px] text-background/55" dir="rtl">
                  פרשת השבוע
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-end gap-x-3 gap-y-1">
                <span className="font-hebrew text-4xl leading-none text-background">
                  {parsha.heDisplayValue}
                </span>
                <span className="font-serif text-2xl italic text-gold-soft">
                  {parsha.displayValue}
                </span>
              </div>
              <div className="mt-1.5 text-xs text-background/55">{parsha.ref}</div>

              {parsha.aliyot.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {parsha.aliyot.map((aliyah, index) => (
                    <Link
                      key={`${aliyah}-${index}`}
                      href={`/read/${encodeURIComponent(aliyah)}`}
                      className="flex items-center gap-1.5 rounded-full border border-background/15 px-2.5 py-1 text-[10px] text-background/70 transition hover:border-gold/50 hover:text-background"
                      title={aliyah}
                    >
                      <span className="font-hebrew text-[11px] text-gold-soft">
                        {aliyahLabel({ standard: index + 1 })}
                      </span>
                      <span className="max-w-[8.5rem] truncate">{aliyah}</span>
                    </Link>
                  ))}
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href={`/read/${encodeURIComponent(parsha.ref)}`}
                  className="btn-gold h-9 px-4 py-1.5 text-xs"
                >
                  Read the parsha
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                {parshaInfo && (
                  <Link
                    href={`/tikkun/${parshaInfo.tikkun.startPage}?parsha=${parshaInfo.slug}`}
                    className="btn h-9 border border-background/20 px-3 py-1.5 text-xs text-background hover:bg-background/10"
                  >
                    Tikkun p. {parshaInfo.tikkun.startPage}
                  </Link>
                )}
              </div>

              {haftarah && (
                <Link
                  href={`/read/${encodeURIComponent(haftarah.ref)}`}
                  className="mt-4 flex items-center gap-2 border-t border-background/10 pt-3 text-[10px] text-background/55 transition hover:text-gold-soft"
                >
                  <BookOpen className="h-3 w-3" />
                  Haftarah: {haftarah.displayValue}
                </Link>
              )}
            </div>
          ) : (
            <div className="flex flex-col justify-center rounded-2xl border border-dashed border-line bg-surface2/30 p-6 text-sm text-muted">
              <p>
                The weekly parsha could not be loaded right now. You can still
                open the{" "}
                <Link href="/tikkun" className="font-medium text-gold hover:underline">
                  tikkun
                </Link>{" "}
                or browse the{" "}
                <Link href="/library" className="font-medium text-gold hover:underline">
                  library
                </Link>
                .
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <div className="eyebrow mb-2">Today's learning</div>
            <h2 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
              A page from each world
            </h2>
          </div>
          <span className="hidden items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-muted sm:flex">
            <Clock3 className="h-3 w-3" />
            {calendar?.date || toISODate(today)}
          </span>
        </div>

        {calendarError ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface/60 p-6 text-sm text-muted">
            The daily learning page is resting. Please try again in a moment.
          </div>
        ) : daily.length > 0 ? (
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {daily.map((item) => (
              <DailyRow key={`${item.title}-${item.ref || item.url}`} item={item} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-line bg-surface/60 p-6 text-sm text-muted">
            No daily items were returned for today.
          </div>
        )}
      </section>

      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="eyebrow mb-2">The Hebrew month</div>
            <h2 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
              {monthLabel(firstOfMonth)}
            </h2>
            <div className="mt-1 font-hebrew text-lg text-gold" dir="rtl">
              {monthHebrew}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/calendar?month=${monthKey(prevMonth)}`}
              className="btn-ghost h-9 px-3 py-1.5 text-xs"
            >
              <ChevronLeft className="h-4 w-4" />
              {monthLabel(prevMonth)}
            </Link>
            <Link
              href="/calendar"
              className="btn-ghost h-9 px-3 py-1.5 text-xs"
            >
              Today
            </Link>
            <Link
              href={`/calendar?month=${monthKey(nextMonth)}`}
              className="btn-ghost h-9 px-3 py-1.5 text-xs"
            >
              {monthLabel(nextMonth)}
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="grid grid-cols-7 border-b border-line bg-surface2/40">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div
                key={day}
                className="py-2 text-center text-[9px] font-semibold uppercase tracking-[0.14em] text-muted"
              >
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {matrix.flat().map((date, index) => {
              if (!date) {
                return (
                  <div
                    key={`empty-${index}`}
                    className="min-h-[88px] border-b border-r border-line/60 bg-surface2/20 sm:min-h-[104px]"
                  />
                );
              }
              const iso = toISODate(date);
              const events = eventsByDate.get(iso) || [];
              const isToday = sameDay(date, today);
              const hebrewDay = getHebrewDateParts(date).day;
              const holidayEvents = events.filter(
                (event) => event.category === "holiday"
              );
              const otherEvents = events.filter(
                (event) => event.category !== "holiday"
              );

              return (
                <div
                  key={iso}
                  className={cn(
                    "relative min-h-[88px] border-b border-r border-line/60 p-1.5 transition sm:min-h-[104px] sm:p-2",
                    isToday && "bg-gold/[0.07]"
                  )}
                >
                  <div className="flex items-start justify-between gap-1">
                    <span
                      className={cn(
                        "flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-semibold",
                        isToday
                          ? "bg-gold text-white"
                          : "text-ink"
                      )}
                    >
                      {date.getDate()}
                    </span>
                    <span className="font-hebrew text-[10px] text-muted/70">
                      {hebrewDay}
                    </span>
                  </div>

                  <div className="mt-1 space-y-0.5">
                    {holidayEvents.slice(0, 2).map((event) => (
                      <div
                        key={event.title + event.date}
                        className="truncate rounded bg-gold/10 px-1 py-0.5 text-[8px] font-medium leading-3 text-gold"
                        title={event.title}
                      >
                        {event.title.replace(/^(Erev|Pesach|Shabbat)\s*/, "$1 ")}
                      </div>
                    ))}
                    {holidayEvents.length === 0 &&
                      otherEvents.slice(0, 1).map((event) => (
                        <div
                          key={event.title + event.date}
                          className="truncate rounded bg-olive/10 px-1 py-0.5 text-[8px] leading-3 text-olive"
                          title={event.title}
                        >
                          {event.title.replace("Parashat ", "")}
                        </div>
                      ))}
                  </div>

                  {events.length > 2 && (
                    <div className="absolute bottom-1 left-2 text-[8px] text-muted/60">
                      +{events.length - 2}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-2xl border border-line bg-surface p-5">
            <h3 className="flex items-center gap-2 font-serif text-xl font-semibold text-ink">
              <CalendarDays className="h-4 w-4 text-gold" />
              Holidays &amp; Rosh Chodesh
            </h3>
            {holidays.length === 0 ? (
              <p className="mt-3 text-xs leading-5 text-muted">
                No special days are listed for this month.
              </p>
            ) : (
              <div className="mt-3 space-y-1">
                {holidays.map((event) => (
                  <div
                    key={`${event.date}-${event.title}`}
                    className="flex items-baseline justify-between gap-3 rounded-lg px-2 py-1.5 transition hover:bg-surface2/50"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-ink">
                        {event.title}
                      </div>
                      <div className="truncate font-hebrew text-xs text-muted" dir="rtl">
                        {event.hebrew}
                      </div>
                    </div>
                    <div className="shrink-0 text-[10px] text-muted">
                      {parseISODate(event.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5">
            <h3 className="flex items-center gap-2 font-serif text-xl font-semibold text-ink">
              <BookOpen className="h-4 w-4 text-gold" />
              Shabbat &amp; the week
            </h3>
            <div className="mt-3 space-y-1">
              {hebcal.items
                .filter(
                  (event) =>
                    event.category === "parashat" ||
                    event.title.toLowerCase().includes("shabbat")
                )
                .slice(0, 8)
                .map((event) => (
                  <div
                    key={`${event.date}-${event.title}`}
                    className="flex items-baseline justify-between gap-3 rounded-lg px-2 py-1.5 transition hover:bg-surface2/50"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-ink">
                        {event.title}
                      </div>
                      <div className="truncate font-hebrew text-xs text-muted" dir="rtl">
                        {event.hebrew}
                      </div>
                    </div>
                    <div className="shrink-0 text-[10px] text-muted">
                      {parseISODate(event.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                  </div>
                ))}
              {hebcal.items.filter(
                (event) =>
                  event.category === "parashat" ||
                  event.title.toLowerCase().includes("shabbat")
              ).length === 0 && (
                <p className="text-xs leading-5 text-muted">
                  No parsha or Shabbat entries were returned for this month.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-[10px] text-muted">
        <span className="flex items-center gap-2">
          <ArrowLeft className="h-3 w-3" />
          Daily learning from Sefaria · holidays from Hebcal
        </span>
        <Link href="/tikkun" className="font-medium text-gold hover:text-ink">
          Prepare the parsha with the tikkun →
        </Link>
      </div>
    </div>
  );
}
