import fs from "node:fs";
import path from "node:path";
import parshiyotData from "@/data/parshiyot.json";
import type { TikkunLine, TikkunParsha } from "./types";

export const TIKKUN_PAGE_COUNT = 245;

export const PARSHIYOT = parshiyotData as TikkunParsha[];

const pageCache = new Map<number, TikkunLine[]>();

export function getTikkunPage(page: number): TikkunLine[] | null {
  if (!Number.isInteger(page) || page < 1 || page > TIKKUN_PAGE_COUNT) {
    return null;
  }
  const cached = pageCache.get(page);
  if (cached) return cached;
  const file = path.join(
    process.cwd(),
    "public",
    "tikkun",
    "pages",
    `${page}.json`
  );
  try {
    const lines = JSON.parse(fs.readFileSync(file, "utf8")) as TikkunLine[];
    pageCache.set(page, lines);
    return lines;
  } catch {
    return null;
  }
}

export function findParsha(slug: string): TikkunParsha | null {
  return PARSHIYOT.find((parsha) => parsha.slug === slug) || null;
}

export function findParshaByRef(ref: string): TikkunParsha | null {
  const start = ref.split("-")[0]?.trim();
  if (!start) return null;
  return (
    PARSHIYOT.find((parsha) => parsha.ref.split("-")[0]?.trim() === start) ||
    null
  );
}

export interface TikkunPageSpan {
  slug: string;
  name: string;
  he: string;
  ref: string;
  startPage: number;
  endPage: number;
  startLine: number;
  endLine: number;
  startsHere: boolean;
  endsHere: boolean;
}

/**
 * Which parshiyot appear on a tikkun page, and on which lines (1-based).
 * A page can hold the end of one parsha and the beginning of the next.
 */
export function getParshiyotForPage(
  page: number,
  lineCount: number
): TikkunPageSpan[] {
  return PARSHIYOT.filter((parsha) => {
    const { startPage, endPage } = parsha.tikkun;
    return (
      startPage !== null &&
      endPage !== null &&
      startPage <= page &&
      endPage >= page
    );
  })
    .map((parsha) => {
      const startsHere = parsha.tikkun.startPage === page;
      const endsHere = parsha.tikkun.endPage === page;
      const startLine = startsHere
        ? Math.min(parsha.tikkun.startLine ?? 1, lineCount)
        : 1;
      const endLine = endsHere
        ? Math.min(parsha.tikkun.endLine ?? lineCount, lineCount)
        : lineCount;
      return {
        slug: parsha.slug,
        name: parsha.name,
        he: parsha.he,
        ref: parsha.ref,
        startPage: parsha.tikkun.startPage ?? page,
        endPage: parsha.tikkun.endPage ?? page,
        startLine: Math.max(1, startLine),
        endLine: Math.max(startLine, endLine),
        startsHere,
        endsHere,
      };
    });
}

export interface TikkunParshaPages {
  parsha: TikkunParsha;
  pages: Array<{
    page: number;
    startLine: number;
    endLine: number;
    isFirst: boolean;
    isLast: boolean;
  }>;
}

export function getTikkunPagesForParsha(
  parsha: TikkunParsha
): TikkunParshaPages {
  const { startPage, startLine, endPage, endLine } = parsha.tikkun;
  if (startPage === null || endPage === null) {
    return { parsha, pages: [] };
  }
  const pages: TikkunParshaPages["pages"] = [];
  for (let page = startPage; page <= endPage; page += 1) {
    const lines = getTikkunPage(page);
    const lineCount = lines?.length || 0;
    pages.push({
      page,
      startLine: page === startPage ? startLine ?? 1 : 1,
      endLine: page === endPage ? Math.min(endLine ?? lineCount, lineCount) : lineCount,
      isFirst: page === startPage,
      isLast: page === endPage,
    });
  }
  return { parsha, pages };
}

export const TIKKUN_BOOKS = [
  { number: 1, name: "Bereshit", he: "בראשית", english: "Genesis" },
  { number: 2, name: "Shemot", he: "שמות", english: "Exodus" },
  { number: 3, name: "Vayikra", he: "ויקרא", english: "Leviticus" },
  { number: 4, name: "Bamidbar", he: "במדבר", english: "Numbers" },
  { number: 5, name: "Devarim", he: "דברים", english: "Deuteronomy" },
] as const;

export function parshiyotByBook() {
  return TIKKUN_BOOKS.map((book) => ({
    ...book,
    parshiyot: PARSHIYOT.filter((parsha) => parsha.bookNumber === book.number),
  }));
}

export function tikkunHref(parsha: TikkunParsha): string {
  const page = parsha.tikkun.startPage || 1;
  return `/tikkun/${page}?parsha=${parsha.slug}`;
}
