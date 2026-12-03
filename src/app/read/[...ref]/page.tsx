import Link from "next/link";
import { getCommentary, getText, SefariaError } from "@/lib/sefaria";
import { normalizeRef, refToTitle } from "@/lib/text";
import { Reader } from "@/components/reader/Reader";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ ref: string[] }>;
}) {
  const { ref } = await params;
  const raw = normalizeRef((ref || []).join("/"));
  const title = refToTitle(raw) || raw;
  return {
    title,
    description: `Read ${title} in Hebrew and English, with commentary, notes, and highlights — in the Otzar library.`,
  };
}

function ReaderError({
  reference,
  message,
}: {
  reference: string;
  message: string;
}) {
  return (
    <div className="mx-auto max-w-2xl py-10">
      <div className="rounded-3xl border border-line bg-surface p-8 shadow-card sm:p-10">
        <div className="eyebrow">The library</div>
        <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight text-ink">
          We couldn't open that page.
        </h1>
        <p className="mt-4 text-sm leading-6 text-muted">{message}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/library" className="btn-primary">
            Browse the library
          </Link>
          <Link href="/search" className="btn-ghost">
            Search for a text
          </Link>
          <Link href="/" className="btn-ghost">
            Home
          </Link>
        </div>
        <div className="mt-7 rounded-xl bg-surface2/50 px-4 py-3 text-[11px] text-muted">
          Reference: <span className="font-medium text-ink">{reference}</span>
        </div>
      </div>
    </div>
  );
}

export default async function ReadPage({
  params,
}: {
  params: Promise<{ ref: string[] }>;
}) {
  const { ref } = await params;
  const reference = (ref || []).join("/");

  try {
    const [text, commentary] = await Promise.all([
      getText(reference),
      getCommentary(reference),
    ]);
    return <Reader text={text} commentary={commentary} />;
  } catch (error) {
    const message =
      error instanceof SefariaError
        ? error.message
        : "Something went wrong while opening this text. Please try again in a moment.";
    return <ReaderError reference={reference} message={message} />;
  }
}
