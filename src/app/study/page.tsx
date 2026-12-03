import Link from "next/link";
import { BookOpen, Search, Users } from "lucide-react";
import { getText } from "@/lib/sefaria";
import type { TextData } from "@/lib/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Chavruta } from "@/components/study/Chavruta";

export const metadata = {
  title: "Chavruta",
  description:
    "Study two sources side by side — Torah and commentary, Talmud and Rashi, psalm and psalm — with shared notes.",
};

export default async function StudyPage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string; b?: string }>;
}) {
  const { a, b } = await searchParams;
  const refA = (a || "").trim() || "Genesis 1";
  const refB = (b || "").trim() || "Rashi on Genesis 1:1:1";

  const [resultA, resultB] = await Promise.allSettled([
    getText(refA),
    getText(refB),
  ]);

  const textA: TextData | null =
    resultA.status === "fulfilled" ? resultA.value : null;
  const textB: TextData | null =
    resultB.status === "fulfilled" ? resultB.value : null;

  return (
    <div>
      <PageHeader
        eyebrow="Chavruta · חברותא"
        title="Two sources, one conversation."
        heTitle="חברותא"
        description="Set two texts beside each other — Torah and Rashi, Talmud and Tosafot, a psalm and its answer — and let them speak. Change either side at any time; keep your questions in the shared notes below."
        actions={
          <>
            <Link href="/library" className="btn-ghost">
              <BookOpen className="h-4 w-4" />
              Find a text
            </Link>
            <Link href="/search" className="btn-primary">
              <Search className="h-4 w-4" />
              Search inside
            </Link>
          </>
        }
      />

      <div className="mb-5 flex items-start gap-3 rounded-2xl border border-line bg-surface2/40 px-4 py-3">
        <Users className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
        <p className="text-xs leading-5 text-muted">
          <span className="font-medium text-ink">A note on pairing.</span> A
          classic chavruta reads the primary text with its commentary, then
          argues with both. Try{" "}
          <Link
            href="/study?a=Berakhot%202a&b=Rashi%20on%20Berakhot%202a%3A1"
            className="font-medium text-gold hover:underline"
          >
            Berakhot 2a with Rashi
          </Link>{" "}
          — or set any two references you like.
        </p>
      </div>

      <Chavruta
        key={`${refA}|${refB}`}
        initialA={refA}
        initialB={refB}
        initialTextA={textA}
        initialTextB={textB}
      />
    </div>
  );
}
