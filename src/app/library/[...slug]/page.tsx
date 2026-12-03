import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, ChevronRight, FolderOpen } from "lucide-react";
import { findCategoryBySlug, getCategoryTrail } from "@/lib/library";
import { CategoryBookGrid } from "@/components/library/CategoryBookGrid";
import { PageHeader } from "@/components/ui/PageHeader";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const category = findCategoryBySlug(slug);
  if (!category) return { title: "Shelf not found" };
  return {
    title: category.title,
    description:
      category.description ||
      `Browse ${category.count.toLocaleString()} books in ${category.title}.`,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const category = findCategoryBySlug(slug);
  if (!category) notFound();

  const trail = getCategoryTrail(category);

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
        eyebrow={`${category.count.toLocaleString()} books · ${category.path.join(" / ")}`}
        title={category.title}
        heTitle={category.heTitle}
        description={
          category.description ||
          `Browse the ${category.title} shelf — ${category.count.toLocaleString()} works, from primary texts to commentary and reference.`
        }
        actions={
          category.children.length > 0 ? (
            <Link href="/search" className="btn-ghost">
              <BookOpen className="h-4 w-4" />
              Search this tradition
            </Link>
          ) : undefined
        }
      />

      {category.children.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            <FolderOpen className="h-4 w-4 text-gold" />
            Sub-shelves
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {category.children.map((child) => {
              const sample =
                child.books.length > 0
                  ? child.books
                  : child.children.flatMap((grandchild) => grandchild.books);
              return (
                <Link
                  key={child.slug}
                  href={`/library/${child.slug}`}
                  className="group flex flex-col rounded-2xl border border-line bg-surface p-5 transition-all duration-300 ease-silk hover:-translate-y-0.5 hover:border-gold/40 hover:shadow-lift"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-ink">{child.title}</h3>
                      <div className="mt-0.5 font-hebrew text-sm text-muted" dir="rtl">
                        {child.heTitle}
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                      {child.count.toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted">
                    {child.description || `${child.count.toLocaleString()} books on this shelf.`}
                  </p>
                  <div className="mt-auto flex flex-wrap gap-1 pt-3">
                    {sample.slice(0, 2).map((book) => (
                      <span
                        key={book.title}
                        className="max-w-full truncate rounded-full bg-surface2/60 px-2 py-0.5 text-[10px] text-muted"
                      >
                        {book.title}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted transition group-hover:text-gold">
                    Open
                    <ArrowRight className="h-3 w-3" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {category.books.length > 0 && (
        <section>
          <div className="mb-4 flex items-end justify-between">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              {category.children.length > 0 ? "Directly on this shelf" : "Books"}
            </h2>
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              {category.count.toLocaleString()} total
            </span>
          </div>
          <CategoryBookGrid books={category.books} />
        </section>
      )}

      {category.books.length === 0 && category.children.length === 0 && (
        <div className="rounded-3xl border border-dashed border-line bg-surface/60 py-16 text-center">
          <p className="text-sm text-muted">
            This shelf is being prepared. Try{" "}
            <Link href="/library" className="font-medium text-gold hover:underline">
              another shelf
            </Link>
            .
          </p>
        </div>
      )}
    </div>
  );
}
