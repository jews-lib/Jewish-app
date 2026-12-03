import { notFound } from "next/navigation";
import {
  getParshiyotForPage,
  getTikkunPage,
  PARSHIYOT,
  TIKKUN_PAGE_COUNT,
} from "@/lib/tikkun";
import { TikkunReader } from "@/components/tikkun/TikkunReader";

export const revalidate = 86400;

function parsePage(value: string): number | null {
  const page = Number.parseInt(value, 10);
  if (!Number.isFinite(page) || page < 1 || page > TIKKUN_PAGE_COUNT) {
    return null;
  }
  return page;
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ page: string }>;
  searchParams: Promise<{ parsha?: string; line?: string }>;
}) {
  const { page: raw } = await params;
  const { parsha: parshaSlug } = await searchParams;
  const page = parsePage(raw);
  if (!page) return { title: "Tikkun page not found" };
  const lines = getTikkunPage(page);
  const spans = getParshiyotForPage(page, lines?.length || 0);
  const parsha =
    spans.find((span) => span.slug === parshaSlug) ||
    spans.find((span) => span.startsHere) ||
    spans[0];
  return {
    title: parsha ? `${parsha.name} — tikkun page ${page}` : `Tikkun page ${page}`,
    description: parsha
      ? `The tikkun layout for Parashat ${parsha.name} (${parsha.ref}), page ${page}.`
      : `Tikkun page ${page} — a faithful scroll layout from tikkun.io.`,
  };
}

export default async function TikkunPageView({
  params,
  searchParams,
}: {
  params: Promise<{ page: string }>;
  searchParams: Promise<{ parsha?: string; line?: string }>;
}) {
  const { page: raw } = await params;
  const { parsha: parshaSlug, line: rawLine } = await searchParams;
  const page = parsePage(raw);
  if (!page) notFound();

  const lines = getTikkunPage(page);
  if (!lines) notFound();

  const spans = getParshiyotForPage(page, lines.length);
  const pageFocus = spans.find((span) => span.startsHere) || spans[0];
  const focusSlug =
    parshaSlug && spans.some((span) => span.slug === parshaSlug)
      ? parshaSlug
      : pageFocus?.slug;
  const focusIndex = focusSlug
    ? PARSHIYOT.findIndex((parsha) => parsha.slug === focusSlug)
    : -1;
  const prev = focusIndex > 0 ? PARSHIYOT[focusIndex - 1] : null;
  const next =
    focusIndex >= 0 && focusIndex < PARSHIYOT.length - 1
      ? PARSHIYOT[focusIndex + 1]
      : null;

  const focusSpan = spans.find((span) => span.slug === focusSlug);
  const parsedLine = Number.parseInt(rawLine || "", 10);
  const initialLine = Number.isFinite(parsedLine)
    ? Math.min(Math.max(1, parsedLine), lines.length)
    : focusSpan?.startsHere
      ? focusSpan.startLine
      : undefined;

  return (
    <TikkunReader
      page={page}
      lines={lines}
      spans={spans}
      focusSlug={focusSlug}
      initialLine={initialLine}
      prevParsha={
        prev
          ? {
              slug: prev.slug,
              name: prev.name,
              he: prev.he,
              page: prev.tikkun.startPage || 1,
            }
          : null
      }
      nextParsha={
        next
          ? {
              slug: next.slug,
              name: next.name,
              he: next.he,
              page: next.tikkun.startPage || 1,
            }
          : null
      }
      totalPages={TIKKUN_PAGE_COUNT}
    />
  );
}
