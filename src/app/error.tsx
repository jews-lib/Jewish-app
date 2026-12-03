"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center py-16 text-center sm:py-24">
      <div className="eyebrow">A page fell out · שגיאה</div>
      <h1 className="mt-3 font-serif text-5xl font-semibold leading-tight text-ink">
        Something interrupted the reading.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-6 text-muted">
        This is usually temporary — a text service taking a breath, or a page
        that could not be loaded. Try again, or return to the library.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={reset} className="btn-primary">
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
        <Link href="/library" className="btn-ghost">
          Browse the library
        </Link>
        <Link href="/" className="btn-ghost">
          Home
        </Link>
      </div>
      {error.digest && (
        <p className="mt-6 text-[10px] text-muted/60">Reference: {error.digest}</p>
      )}
    </div>
  );
}
