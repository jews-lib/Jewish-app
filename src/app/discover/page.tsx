import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  Feather,
  Flame,
  Heart,
  Lightbulb,
  Moon,
  ScrollText,
  Sparkles,
  Sun,
  Users,
} from "lucide-react";
import {
  COLLECTIONS,
  LEARNING_PATHS,
  quoteForDate,
} from "@/lib/recommendations";
import { cn } from "@/lib/cn";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Recommendations } from "@/components/home/Recommendations";
import { RandomText } from "@/components/discover/RandomText";

export const metadata = {
  title: "Discover",
  description:
    "Curated collections, seven-day learning paths, and unexpected doors into the Jewish library.",
};

const ACCENTS = {
  gold: {
    wash: "bg-gold/10",
    text: "text-gold",
    border: "border-gold/30",
    dot: "bg-gold",
  },
  blue: {
    wash: "bg-blue/10",
    text: "text-blue",
    border: "border-blue/30",
    dot: "bg-blue",
  },
  olive: {
    wash: "bg-olive/10",
    text: "text-olive",
    border: "border-olive/30",
    dot: "bg-olive",
  },
  wine: {
    wash: "bg-wine/10",
    text: "text-wine",
    border: "border-wine/30",
    dot: "bg-wine",
  },
} as const;

const QUESTIONS = [
  {
    icon: Lightbulb,
    question: "How do I begin?",
    he: "מאין מתחילים",
    ref: "Genesis 1",
    title: "Bereshit",
    note: "The first page of everything.",
  },
  {
    icon: Heart,
    question: "What makes a good life?",
    he: "איזו היא דרך טובה",
    ref: "Mishnah Avot 1:1",
    title: "Pirkei Avot",
    note: "The sages' shortest, sharpest answers.",
  },
  {
    icon: Moon,
    question: "Why do we rest?",
    he: "למה שובתים",
    ref: "Genesis 2:1",
    title: "Shabbat",
    note: "The seventh day, from the beginning.",
  },
  {
    icon: Flame,
    question: "How do we argue well?",
    he: "איך חולקים",
    ref: "Bava Metzia 59b",
    title: "The Oven of Akhnai",
    note: "A heavenly voice, a majority, and a lesson.",
  },
  {
    icon: Feather,
    question: "What is prayer?",
    he: "מהי תפילה",
    ref: "Psalms 23",
    title: "The Shepherd Psalm",
    note: "The prayer book of the heart.",
  },
  {
    icon: Sun,
    question: "What is love?",
    he: "מהי אהבה",
    ref: "Song of Songs 1",
    title: "Shir HaShirim",
    note: "The Song of Songs, read on Pesach.",
  },
];

export default function DiscoverPage() {
  const quote = quoteForDate();

  return (
    <div>
      <PageHeader
        eyebrow="Discover · גילוי"
        title="Wander the library."
        heTitle="צא ולמד"
        description="Curated collections, seven-day paths, and a few unexpected doors. Discovery here is not a feed — it is a shelf you can walk along."
        actions={
          <>
            <Link href="/library" className="btn-ghost">
              <BookOpen className="h-4 w-4" />
              Browse everything
            </Link>
            <Link href="/study" className="btn-primary">
              <Users className="h-4 w-4" />
              Study with a partner
            </Link>
          </>
        }
      />

      <section className="relative overflow-hidden rounded-[2rem] border border-line bg-ink p-6 text-background shadow-lift sm:p-9">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-gold/20" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-gold/10 blur-3xl" />
        <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <div className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.22em] text-gold-soft">
              <Sparkles className="h-3.5 w-3.5" />
              A word to carry
            </div>
            <p
              className="mt-4 max-w-2xl font-hebrew text-3xl leading-relaxed text-background sm:text-4xl"
              dir="rtl"
            >
              {quote.he}
            </p>
            <p className="mt-4 max-w-xl font-serif text-lg italic leading-8 text-background/70">
              “{quote.en}”
            </p>
            <Link
              href={`/read/${encodeURIComponent(quote.ref)}`}
              className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-soft hover:text-background"
            >
              {quote.source}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="rounded-2xl border border-background/15 bg-background/[0.045] p-5 backdrop-blur-sm">
            <div className="text-[9px] font-semibold uppercase tracking-[0.18em] text-background/45">
              No plan? Start here.
            </div>
            <p className="mt-2 text-sm leading-6 text-background/70">
              Open a page at random from the classics of the library. You can
              always come back.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <RandomText />
              <Link
                href="/calendar"
                className="btn border border-background/20 px-4 py-2.5 text-background hover:bg-background/10"
              >
                Today's page
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-12">
        <Recommendations />
      </div>

      <section className="mt-14">
        <SectionHeading
          eyebrow="Curated collections"
          title="A shelf within the shelf"
          description="Six small libraries, each with a shape and a mood. Follow one from beginning to end."
          action={{ href: "/library", label: "The full library" }}
        />
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {COLLECTIONS.map((collection) => {
            const accent = ACCENTS[collection.accent];
            return (
              <article
                key={collection.slug}
                id={collection.slug}
                className="scroll-mt-24 rounded-2xl border border-line bg-surface p-5 transition-all duration-300 ease-silk hover:border-gold/30 hover:shadow-card sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl",
                        accent.wash,
                        accent.text
                      )}
                    >
                      <Compass className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-ink">
                        {collection.title}
                      </h3>
                      <div
                        className="font-hebrew text-sm text-muted"
                        dir="rtl"
                      >
                        {collection.he}
                      </div>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em]",
                      accent.border,
                      accent.text
                    )}
                  >
                    {collection.refs.length} texts
                  </span>
                </div>

                <p className="mt-3 text-xs leading-5 text-muted">
                  {collection.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {collection.refs.map((ref, index) => (
                    <Link
                      key={ref}
                      href={`/read/${encodeURIComponent(ref)}`}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-line text-[10px] font-semibold text-muted transition hover:border-gold/50 hover:bg-gold/10 hover:text-ink"
                      title={ref}
                    >
                      {index + 1}
                    </Link>
                  ))}
                </div>

                <Link
                  href={`/read/${encodeURIComponent(collection.refs[0])}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-gold hover:text-ink"
                >
                  Begin the collection
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mt-14">
        <SectionHeading
          eyebrow="Learning paths"
          title="Seven days, one door"
          description="A week of short readings around a single book or question. No enrollment, no streak — just a place to return."
        />
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {LEARNING_PATHS.map((path) => (
            <article
              key={path.id}
              className="flex flex-col rounded-2xl border border-line bg-surface p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="eyebrow">{path.days.length} days</span>
                <span className="font-hebrew text-sm text-muted" dir="rtl">
                  {path.he}
                </span>
              </div>
              <h3 className="mt-3 font-serif text-xl font-semibold text-ink">
                {path.title}
              </h3>
              <p className="mt-2 flex-1 text-xs leading-5 text-muted">
                {path.description}
              </p>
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
                className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-gold hover:text-ink"
              >
                Start day one
                <ArrowRight className="h-3 w-3" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <SectionHeading
          eyebrow="By question"
          title="What are you looking for?"
          description="Sometimes the way in is a question, not a title. Each door opens a text that has been asked before."
        />
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {QUESTIONS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.ref}
                href={`/read/${encodeURIComponent(item.ref)}`}
                className="group flex items-start gap-4 rounded-2xl border border-line bg-surface p-5 transition-all duration-300 ease-silk hover:-translate-y-0.5 hover:border-gold/40 hover:shadow-lift"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface2 text-gold">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-serif text-lg font-semibold leading-tight text-ink">
                    {item.question}
                  </span>
                  <span
                    className="mt-0.5 block font-hebrew text-sm text-muted"
                    dir="rtl"
                  >
                    {item.he}
                  </span>
                  <span className="mt-2 block text-[11px] leading-5 text-muted">
                    {item.note}
                  </span>
                  <span className="mt-2 flex items-center gap-1.5 text-[10px] font-medium text-gold/80">
                    {item.title}
                    <ArrowUpRight className="h-3 w-3" />
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mt-14 rounded-3xl border border-line bg-surface2/40 p-6 sm:p-8">
        <div className="grid gap-6 md:grid-cols-[1.1fr_0.9fr] md:items-center">
          <div>
            <div className="eyebrow">Make it yours</div>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-ink">
              Save a page. Keep a question.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
              Bookmark a text, highlight a line, write a note, or set two sources
              side by side. Everything stays in your browser — no account, no
              feed, no noise.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 md:justify-end">
            <Link href="/saved" className="btn-primary">
              <BookOpen className="h-4 w-4" />
              Open my library
            </Link>
            <Link href="/tikkun" className="btn-ghost">
              <ScrollText className="h-4 w-4" />
              Prepare the parsha
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
