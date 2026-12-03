import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Eye,
  EyeOff,
  ScrollText,
  Sparkles,
} from "lucide-react";
import { getCalendar } from "@/lib/sefaria";
import {
  findParshaByRef,
  PARSHIYOT,
  parshiyotByBook,
  TIKKUN_PAGE_COUNT,
  tikkunHref,
} from "@/lib/tikkun";
import { aliyahLabel } from "@/lib/text";
import { PageHeader } from "@/components/ui/PageHeader";
import { TikkunIndex } from "@/components/tikkun/TikkunIndex";
import type { TikkunParsha } from "@/lib/types";

export const revalidate = 1800;

export const metadata = {
  title: "The tikkun",
  description:
    "Read the weekly parsha in a faithful tikkun layout, with aliyot, ketiv/kri, nikkud, and cantillation toggles.",
};

function pageCount(parsha: TikkunParsha): number {
  const { startPage, endPage } = parsha.tikkun;
  if (!startPage || !endPage) return 0;
  return endPage - startPage + 1;
}

export default async function TikkunPage() {
  let current: TikkunParsha | null = null;
  let aliyot: string[] = [];

  try {
    const calendar = await getCalendar();
    const item = calendar.items.find(
      (entry) => entry.title === "Parashat Hashavua"
    );
    if (item) {
      aliyot = item.aliyot || [];
      current =
        findParshaByRef(item.ref) ||
        PARSHIYOT.find((parsha) =>
          item.displayValue.toLowerCase().includes(parsha.name.toLowerCase())
        ) ||
        null;
    }
  } catch {
    current = null;
  }

  if (!current) {
    current =
      PARSHIYOT.find((parsha) => parsha.slug === "vayeshev") || PARSHIYOT[0];
  }

  const index = PARSHIYOT.findIndex((parsha) => parsha.slug === current!.slug);
  const prev = index > 0 ? PARSHIYOT[index - 1] : null;
  const next =
    index >= 0 && index < PARSHIYOT.length - 1 ? PARSHIYOT[index + 1] : null;
  const groups = parshiyotByBook();

  return (
    <div>
      <PageHeader
        eyebrow="The tikkun · התיקון"
        title="The scroll, line by line."
        heTitle="תיקון קוראים"
        description="A faithful tikkun layout of the weekly parsha, with aliyot marked in the margin, ketiv and kri, vowels, and cantillation — the way a reader prepares the scroll."
        actions={
          <>
            <Link href={tikkunHref(current)} className="btn-primary">
              <ScrollText className="h-4 w-4" />
              Open this week
            </Link>
            <Link
              href={`/read/${encodeURIComponent(current.ref)}`}
              className="btn-ghost"
            >
              <BookOpen className="h-4 w-4" />
              Read with translation
            </Link>
          </>
        }
      />

      <section className="relative overflow-hidden rounded-[2rem] border border-line bg-ink p-6 text-background shadow-lift sm:p-9">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-gold/20" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-gold/10 blur-3xl" />
        <div className="relative grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-gold-soft">
                This week
              </span>
              <span className="font-hebrew text-xs text-background/60" dir="rtl">
                פרשת השבוע
              </span>
            </div>
            <div className="mt-4 flex flex-wrap items-end gap-x-5 gap-y-2">
              <h2 className="font-hebrew text-5xl leading-none text-background sm:text-6xl">
                {current.he}
              </h2>
              <span className="font-serif text-3xl italic text-gold-soft">
                {current.name}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-background/60">
              <span className="font-hebrew text-base text-gold-soft" dir="rtl">
                {current.bookHe}
              </span>
              <span className="text-background/25">·</span>
              <span>{current.ref}</span>
              <span className="text-background/25">·</span>
              <span>
                pages {current.tikkun.startPage}–{current.tikkun.endPage}
              </span>
            </div>

            {aliyot.length > 0 && (
              <div className="mt-5">
                <div className="text-[9px] font-semibold uppercase tracking-[0.18em] text-background/45">
                  Aliyot
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {aliyot.slice(0, 8).map((aliyah, index) => (
                    <span
                      key={`${aliyah}-${index}`}
                      className="flex items-center gap-1.5 rounded-full border border-background/15 bg-background/5 px-2.5 py-1 text-[10px] text-background/70"
                      title={aliyah}
                    >
                      <span className="font-hebrew text-[11px] text-gold-soft">
                        {aliyahLabel({ standard: index + 1 })}
                      </span>
                      <span className="max-w-[10rem] truncate">{aliyah}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-2">
              <Link href={tikkunHref(current)} className="btn-gold">
                <ScrollText className="h-4 w-4" />
                Open the tikkun
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link
                href="/calendar"
                className="btn border border-background/20 px-4 py-2.5 text-background hover:bg-background/10"
              >
                <CalendarDays className="h-4 w-4" />
                The week at a glance
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              {
                label: "Pages",
                value: String(pageCount(current)),
                sub: `${current.tikkun.startPage}–${current.tikkun.endPage}`,
              },
              {
                label: "Aliyot",
                value: String(aliyot.length || 7),
                sub: "readings",
              },
              {
                label: "Parshiyot",
                value: String(PARSHIYOT.length),
                sub: "in the cycle",
              },
              {
                label: "Tikkun pages",
                value: String(TIKKUN_PAGE_COUNT),
                sub: "Bereshit → VeZot HaBerakhah",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-background/12 bg-background/[0.045] p-4 backdrop-blur-sm"
              >
                <div className="font-serif text-3xl font-semibold text-background">
                  {stat.value}
                </div>
                <div className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-gold-soft">
                  {stat.label}
                </div>
                <div className="mt-0.5 truncate text-[10px] text-background/45">
                  {stat.sub}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {prev && (
            <Link
              href={`/tikkun/${prev.tikkun.startPage}?parsha=${prev.slug}`}
              className="btn-ghost"
            >
              <ArrowRight className="h-4 w-4" />
              <span className="font-hebrew text-base" dir="rtl">
                {prev.he}
              </span>
              <span className="hidden text-xs text-muted sm:inline">
                {prev.name}
              </span>
            </Link>
          )}
          {next && (
            <Link
              href={`/tikkun/${next.tikkun.startPage}?parsha=${next.slug}`}
              className="btn-ghost"
            >
              <span className="hidden text-xs text-muted sm:inline">
                {next.name}
              </span>
              <span className="font-hebrew text-base" dir="rtl">
                {next.he}
              </span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          )}
        </div>
        <Link
          href="/discover"
          className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold hover:text-ink"
        >
          <Sparkles className="h-3.5 w-3.5" />
          More ways to learn
        </Link>
      </div>

      <div className="mt-10">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <div className="eyebrow mb-2">The cycle</div>
            <h2 className="font-serif text-3xl font-semibold text-ink">
              All fifty-four parshiyot
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
              Every parsha, its place in the tikkun, and a direct door into the
              page. Begin with this week, or wander.
            </p>
          </div>
        </div>
        <TikkunIndex groups={groups} currentSlug={current.slug} />
      </div>

      <section className="mt-12 grid gap-4 md:grid-cols-3">
        {[
          {
            icon: Eye,
            title: "Ketiv and kri",
            text: "The written word and the read word differ in a handful of places. Switch between them in the reader without leaving the page.",
          },
          {
            icon: EyeOff,
            title: "Vowels and te'amim",
            text: "Hide the nikkud and cantillation marks to practise the unpointed scroll, then bring them back when you need them.",
          },
          {
            icon: ScrollText,
            title: "Aliyot in the margin",
            text: "Each aliyah is marked where it begins, so you can follow the Torah reading as it is called.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-line bg-surface p-5"
            >
              <Icon className="h-5 w-5 text-gold" />
              <h3 className="mt-3 font-serif text-lg font-semibold text-ink">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-muted">{item.text}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
