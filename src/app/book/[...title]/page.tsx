import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  ExternalLink,
  Layers,
  ScrollText,
  Users,
} from "lucide-react";
import { findBookByTitle, findCategoryBySlug } from "@/lib/library";
import { getShape } from "@/lib/sefaria";
import { slugify, truncate } from "@/lib/text";
import { cn } from "@/lib/cn";
import { BookmarkButton } from "@/components/BookmarkButton";
import { PageHeader } from "@/components/ui/PageHeader";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ title: string[] }>;
}) {
  const { title } = await params;
  const book = findBookByTitle((title || []).join("/"));
  if (!book) return { title: "Book not found" };
  return {
    title: book.title,
    description: book.description || `Read ${book.title} in the Otzar library.`,
  };
}

export default async function BookPage({
  params,
}: {
  params: Promise<{ title: string[] }>;
}) {
  const { title } = await params;
  const book = findBookByTitle((title || []).join("/"));
  if (!book) notFound();

  const shape = await getShape(book.title);
  const category = findCategoryBySlug(
    book.categoryPath.map((part) => slugify(part)).join("/")
  );
  const siblings = category
    ? [...category.books, ...category.children.flatMap((child) => child.books)]
        .filter((item) => item.title !== book.title)
        .slice(0, 6)
    : [];

  const sectionName =
    shape?.sectionNames?.[0] ||
    (book.topCategory === "Talmud" ? "Daf" : "Chapter");
  const isDaf = sectionName === "Daf";
  // A Daf shape counts sides from 1a, so skip the unwritten 1a/1b.
  const sectionCount = isDaf
    ? Math.max(0, (shape?.length || 0) - 2)
    : shape?.length || 0;
  const sections = Array.from({ length: sectionCount }, (_, index) => {
    if (!isDaf) return String(index + 1);
    const side = index + 3;
    return `${Math.ceil(side / 2)}${side % 2 === 1 ? "a" : "b"}`;
  });
  const firstSection = sections[0] || "1";
  const hasSectionIndex = sections.length > 0;
  const startRef = hasSectionIndex
    ? `${book.title}.${firstSection}`
    : shape?.startRef || "";
  const startHref = startRef ? `/read/${encodeURIComponent(startRef)}` : "";
  const searchHref = `/search?q=${encodeURIComponent(book.title)}`;
  const sefariaHref = `https://www.sefaria.org/${encodeURIComponent(
    book.title.replace(/\s+/g, "_")
  )}`;
  const pairedTitle = book.title.match(/\s+on\s+(.+)$/)?.[1]?.trim();
  const pairedBook = pairedTitle ? findBookByTitle(pairedTitle) : null;
  const partnerRef = !hasSectionIndex
    ? ""
    : pairedBook
      ? `${pairedBook.title}.${firstSection}`
      : isDaf
        ? `Rashi on ${book.title} ${firstSection}:1`
        : startRef;
  const sectionLabels: Record<string, [string, string]> = {
    Daf: ["Dapim", "Daf"],
    Chapter: ["Chapters", "Chapter"],
    Perek: ["Perakim", "Perek"],
    Siman: ["Simanim", "Siman"],
    Seif: ["Se'ifim", "Se'if"],
    Halakhah: ["Halakhot", "Halakhah"],
    Mishnah: ["Mishnayot", "Mishnah"],
  };
  const [sectionHeading, sectionSingular] = sectionLabels[sectionName] || [
    `${sectionName}s`,
    sectionName,
  ];

  const trail = book.categoryPath.map((part, index) => ({
    title: part,
    slug: book.categoryPath
      .slice(0, index + 1)
      .map((value) => slugify(value))
      .join("/"),
  }));

  return (
    <div>
      <nav className="flex flex-wrap items-center gap-1.5 pb-6 text-[11px] font-medium text-muted">
        <Link href="/library" className="hover:text-gold">
          Library
        </Link>
        {trail.map((item) => (
          <span key={item.slug} className="flex items-center gap-1.5">
            <ChevronRight className="h-3 w-3 text-line" />
            <Link href={`/library/${item.slug}`} className="hover:text-gold">
              {item.title}
            </Link>
          </span>
        ))}
      </nav>

      <PageHeader
        eyebrow={
          book.categoryPath.length > 1
            ? book.categoryPath.slice(0, 2).join(" · ")
            : book.topCategory
        }
        title={book.title}
        heTitle={book.heTitle}
        description={book.description || book.heDescription}
        actions={
          <>
            {startHref ? (
              <Link href={startHref} className="btn-primary">
                <BookOpen className="h-4 w-4" />
                Start reading
              </Link>
            ) : (
              <Link href={searchHref} className="btn-primary">
                <BookOpen className="h-4 w-4" />
                Find a section
              </Link>
            )}
            <BookmarkButton
              reference={book.title}
              title={book.title}
              heRef={book.heTitle}
              category={book.topCategory}
            />
            <Link href="/study" className="btn-ghost">
              <Users className="h-4 w-4" />
              Chavruta
            </Link>
          </>
        }
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <section>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-ink">
                  <Layers className="h-5 w-5 text-gold" />
                  {hasSectionIndex ? sectionHeading : "Inside this work"}
                </h2>
                <p className="mt-1 text-xs text-muted">
                  {hasSectionIndex
                    ? `${sections.length} ${sectionHeading.toLowerCase()} · choose a starting point`
                    : "This work is organized as a collection of sections."}
                </p>
              </div>
              {hasSectionIndex && startHref && (
                <Link
                  href={startHref}
                  className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold hover:text-ink"
                >
                  Jump to the beginning
                  <ArrowRight className="h-3 w-3" />
                </Link>
              )}
            </div>

            {hasSectionIndex ? (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6">
                {sections.map((section) => {
                  const href = `/read/${encodeURIComponent(
                    `${book.title}.${section}`
                  )}`;
                  return (
                    <Link
                      key={section}
                      href={href}
                      className={cn(
                        "group flex flex-col items-center justify-center rounded-xl border border-line bg-surface px-2 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/50 hover:bg-gold/5"
                      )}
                    >
                      <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted group-hover:text-gold">
                        {sectionSingular}
                      </span>
                      <span className="mt-1 font-serif text-2xl font-semibold text-ink">
                        {section}
                      </span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-line bg-surface p-6">
                <p className="text-sm leading-6 text-muted">
                  {shape?.startRef
                    ? "This work is a collection of sections rather than a numbered chapter sequence. Open the first section to begin, or browse the full structure on Sefaria."
                    : "This work does not expose a simple chapter index. Search for a passage, or browse the full structure on Sefaria."}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={startHref || searchHref}
                    className="btn-primary"
                  >
                    {startHref ? "Open the first section" : "Search inside this work"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href={sefariaHref}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-ghost"
                  >
                    <ExternalLink className="h-4 w-4" />
                    View on Sefaria
                  </a>
                </div>
              </div>
            )}
          </section>

          <section className="mt-10 rounded-2xl border border-line bg-surface p-6">
            <h2 className="font-serif text-xl font-semibold text-ink">About this book</h2>
            <p className="mt-3 text-sm leading-7 text-muted">
              {book.description || "A work in the Otzar library."}
            </p>
            {book.heDescription && (
              <p className="mt-3 font-hebrew text-lg leading-8 text-muted" dir="rtl">
                {book.heDescription}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {book.categories.map((item) => (
                <span key={item} className="chip">
                  {item}
                </span>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-5">
            <div className="eyebrow">Reading tools</div>
            <div className="mt-4 space-y-2">
              {startHref ? (
                <Link href={startHref} className="nav-link bg-surface2/50">
                  <BookOpen className="h-4 w-4 text-gold" />
                  Open in the reader
                </Link>
              ) : (
                <Link href={searchHref} className="nav-link bg-surface2/50">
                  <BookOpen className="h-4 w-4 text-gold" />
                  Find a section
                </Link>
              )}
              {partnerRef && (
                <Link
                  href={`/study?a=${encodeURIComponent(startRef)}&b=${encodeURIComponent(
                    partnerRef
                  )}`}
                  className="nav-link bg-surface2/50"
                >
                  <Users className="h-4 w-4 text-gold" />
                  Study side by side
                </Link>
              )}
              {book.topCategory === "Tanakh" && (
                <Link href="/tikkun" className="nav-link bg-surface2/50">
                  <ScrollText className="h-4 w-4 text-gold" />
                  Open the tikkun
                </Link>
              )}
            </div>
          </div>

          {siblings.length > 0 && (
            <div className="rounded-2xl border border-line bg-surface p-5">
              <div className="eyebrow">On the same shelf</div>
              <div className="mt-3 space-y-1">
                {siblings.map((sibling) => (
                  <Link
                    key={sibling.title}
                    href={`/book/${encodeURIComponent(sibling.title)}`}
                    className="group flex items-center justify-between gap-2 rounded-lg px-2 py-2 transition hover:bg-surface2"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-medium text-ink">
                        {sibling.title}
                      </span>
                      <span className="block truncate text-[10px] text-muted">
                        {truncate(sibling.description, 70)}
                      </span>
                    </span>
                    <ChevronRight className="h-3 w-3 shrink-0 text-muted group-hover:text-gold" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-line bg-surface2/45 p-5 text-xs leading-6 text-muted">
            <span className="font-medium text-ink">A note on the text.</span>{" "}
            Hebrew and English are served from the open Sefaria library. Some
            works have multiple translations; the reader chooses the primary
            version.
          </div>
        </aside>
      </div>
    </div>
  );
}
