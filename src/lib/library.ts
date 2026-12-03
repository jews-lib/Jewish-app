import fs from "node:fs";
import path from "node:path";
import type { Library, LibraryBook, LibraryCategory } from "./types";

let cache: Library | null = null;
let allBooksCache: LibraryBook[] | null = null;

export function getLibrary(): Library {
  if (cache) return cache;
  const file = path.join(process.cwd(), "src", "data", "library.json");
  cache = JSON.parse(fs.readFileSync(file, "utf8")) as Library;
  return cache;
}

export function getAllBooks(): LibraryBook[] {
  if (allBooksCache) return allBooksCache;
  const books: LibraryBook[] = [];
  const walk = (categories: LibraryCategory[]) => {
    for (const category of categories) {
      books.push(...category.books);
      walk(category.children);
    }
  };
  walk(getLibrary());
  allBooksCache = books;
  return books;
}

export function findCategoryBySlug(
  slugPath: string | string[]
): LibraryCategory | null {
  const slug = Array.isArray(slugPath) ? slugPath.join("/") : slugPath;
  const walk = (categories: LibraryCategory[]): LibraryCategory | null => {
    for (const category of categories) {
      if (category.slug === slug) return category;
      const found = walk(category.children);
      if (found) return found;
    }
    return null;
  };
  return walk(getLibrary());
}

export function findBookByTitle(title: string): LibraryBook | null {
  let decoded = title;
  try {
    decoded = decodeURIComponent(title);
  } catch {
    decoded = title;
  }
  const clean = decoded.replace(/_/g, " ").trim().toLowerCase();
  if (!clean) return null;
  return (
    getAllBooks().find(
      (book) =>
        book.title.toLowerCase() === clean ||
        book.title.replace(/_/g, " ").toLowerCase() === clean
    ) || null
  );
}

export interface BookSearchResult {
  book: LibraryBook;
  categoryPath: string[];
}

export function searchLibrary(query: string, limit = 24): BookSearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const scored: Array<BookSearchResult & { score: number }> = [];

  for (const book of getAllBooks()) {
    const title = book.title.toLowerCase();
    const heTitle = book.heTitle.toLowerCase();
    const description = book.description.toLowerCase();
    let score = 0;
    if (title === q || heTitle === q) score += 200;
    if (title.startsWith(q)) score += 120;
    if (heTitle.startsWith(q)) score += 110;
    if (title.includes(q)) score += 60;
    if (heTitle.includes(q)) score += 55;
    if (description.includes(q)) score += 15;
    if (!score) continue;
    scored.push({
      book,
      categoryPath: book.categoryPath,
      score,
    });
  }

  return scored
    .sort((a, b) => b.score - a.score || a.book.title.localeCompare(b.book.title))
    .slice(0, limit);
}

export function countCategories(categories: LibraryCategory[]): number {
  return categories.reduce(
    (total, category) => total + 1 + countCategories(category.children),
    0
  );
}

export interface LibraryStats {
  books: number;
  categories: number;
  topCategories: number;
  tikkunPages: number;
  parshiyot: number;
}

export function getLibraryStats(): LibraryStats {
  const library = getLibrary();
  return {
    books: library.reduce((total, category) => total + category.count, 0),
    categories: countCategories(library),
    topCategories: library.length,
    tikkunPages: 245,
    parshiyot: 54,
  };
}

export function getCategoryTrail(
  category: LibraryCategory
): Array<{ title: string; slug: string; heTitle: string }> {
  const trail: Array<{ title: string; slug: string; heTitle: string }> = [];
  const walk = (
    categories: LibraryCategory[],
    ancestors: Array<{ title: string; slug: string; heTitle: string }>
  ): boolean => {
    for (const item of categories) {
      const next = [
        ...ancestors,
        { title: item.title, slug: item.slug, heTitle: item.heTitle },
      ];
      if (item.slug === category.slug) {
        trail.push(...next);
        return true;
      }
      if (walk(item.children, next)) return true;
    }
    return false;
  };
  walk(getLibrary(), []);
  return trail;
}
