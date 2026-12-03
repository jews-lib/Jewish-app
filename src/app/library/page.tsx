import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  LibraryBig,
  ScrollText,
  Search,
} from "lucide-react";
import { getLibrary, getLibraryStats } from "@/lib/library";
import { PageHeader } from "@/components/ui/PageHeader";
import { LibraryQuickSearch } from "@/components/library/LibraryQuickSearch";

export const metadata = {
  title: "The library",
  description:
    "Browse 6,610 Jewish books by category: Tanakh, Talmud, Mishnah, Midrash, Halakhah, Kabbalah, and more.",
};

export default function LibraryPage() {
  const library = getLibrary();
  const stats = getLibraryStats();

  return (
    <div>
      <PageHeader
        eyebrow="The library · הספרייה"
        title="Every shelf, open."
        heTitle="כל מדף פתוח"
        description="A complete map of the Jewish bookshelf — from the five books of Moses to the responsa of the modern era. Choose a shelf, or search for a title."
        actions={
          <>
            <Link href="/search" className="btn-ghost">
              <Search className="h-4 w-4" />
              Search inside texts
            </Link>
            <Link href="/discover" className="btn-primary">
              <Compass className="h-4 w-4" />
              Find a path
            </Link>
          </>
        }
      />

      <div className="mb-8 flex flex-col gap-5 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <LibraryQuickSearch />
        <div className="flex shrink-0 gap-6">
          <div>
            <div className="font-serif text-2xl font-semibold text-ink">
              {stats.books.toLocaleString()}
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              books
            </div>
          </div>
          <div>
            <div className="font-serif text-2xl font-semibold text-ink">
              {stats.topCategories}
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              shelves
            </div>
          </div>
          <div>
            <div className="font-serif text-2xl font-semibold text-ink">
              {stats.tikkunPages}
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              tikkun pages
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {library.map((category, index) => {
          const sample =
            category.books.length > 0
              ? category.books
              : category.children.flatMap((child) => child.books);
          return (
            <Link
              key={category.slug}
              href={`/library/${category.slug}`}
              className="group relative overflow-hidden rounded-3xl border border-line bg-surface p-6 transition-all duration-300 ease-silk hover:-translate-y-0.5 hover:border-gold/40 hover:shadow-lift sm:p-7"
            >
              <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-gold/[0.045] transition-transform duration-500 group-hover:scale-125" />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold">
                    {category.count.toLocaleString()} books
                  </div>
                  <h2 className="mt-2 font-serif text-2xl font-semibold text-ink sm:text-[1.7rem]">
                    {category.title}
                  </h2>
                  <div className="mt-1 font-hebrew text-lg text-muted" dir="rtl">
                    {category.heTitle}
                  </div>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-xs font-semibold text-muted transition group-hover:border-gold/40 group-hover:text-gold">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>

              <p className="relative mt-3 line-clamp-2 max-w-xl text-sm leading-6 text-muted">
                {category.description ||
                  `A shelf of ${category.count.toLocaleString()} works in the ${category.title} tradition.`}
              </p>

              <div className="relative mt-4 flex flex-wrap gap-1.5">
                {category.children.slice(0, 4).map((child) => (
                  <span key={child.slug} className="chip bg-surface2/50 text-[10px]">
                    {child.title}
                  </span>
                ))}
                {category.children.length === 0 &&
                  sample.slice(0, 3).map((book) => (
                    <span key={book.title} className="chip bg-surface2/50 text-[10px]">
                      {book.title}
                    </span>
                  ))}
              </div>

              <div className="relative mt-5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted transition group-hover:text-gold">
                <LibraryBig className="h-3.5 w-3.5" />
                Browse this shelf
                <ArrowRight className="h-3 w-3" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          {
            icon: BookOpen,
            title: "Read side by side",
            description: "Hebrew and English, with commentary in the margins.",
            href: "/read/Genesis.1",
          },
          {
            icon: ScrollText,
            title: "Open the tikkun",
            description: "A faithful scroll layout for the weekly parsha.",
            href: "/tikkun",
          },
          {
            icon: Compass,
            title: "Follow a path",
            description: "Seven-day journeys through the classics.",
            href: "/discover",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.title}
              href={item.href}
              className="group rounded-2xl border border-line bg-surface p-5 transition hover:border-gold/40 hover:shadow-lift"
            >
              <Icon className="h-5 w-5 text-gold" />
              <h3 className="mt-3 font-serif text-lg font-semibold text-ink">{item.title}</h3>
              <p className="mt-1 text-xs leading-5 text-muted">{item.description}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
