import Link from "next/link";
import { ArrowRight, Compass, LibraryBig, ScrollText } from "lucide-react";
import { Logo } from "@/components/Logo";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center py-16 text-center sm:py-24">
      <Logo className="h-16 w-16" />
      <div className="eyebrow mt-6">404 · לא נמצא</div>
      <h1 className="mt-3 font-serif text-5xl font-semibold leading-tight text-ink sm:text-6xl">
        This page is not on the shelf.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-6 text-muted">
        The reference may have moved, or the link may be incomplete. The library
        is still open — start from a shelf, a search, or the weekly page.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-2">
        <Link href="/library" className="btn-primary">
          <LibraryBig className="h-4 w-4" />
          Browse the library
        </Link>
        <Link href="/search" className="btn-ghost">
          <Compass className="h-4 w-4" />
          Search the texts
        </Link>
        <Link href="/tikkun" className="btn-ghost">
          <ScrollText className="h-4 w-4" />
          Open the tikkun
        </Link>
      </div>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold hover:text-ink"
      >
        Return home
        <ArrowRight className="h-3 w-3" />
      </Link>
    </div>
  );
}
