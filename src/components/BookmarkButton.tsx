"use client";

import { Bookmark, Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { toggleBookmark, useBookmarks } from "@/lib/store";

export function BookmarkButton({
  reference,
  title,
  heRef,
  category,
  compact = false,
  className,
}: {
  reference: string;
  title: string;
  heRef: string;
  category: string;
  compact?: boolean;
  className?: string;
}) {
  const { items } = useBookmarks();
  const saved = items.some((bookmark) => bookmark.ref === reference);

  return (
    <button
      type="button"
      onClick={() =>
        toggleBookmark({ ref: reference, title, heRef, category })
      }
      className={cn(
        compact ? "btn-icon" : "btn-ghost",
        saved && !compact && "border-gold/40 bg-gold/10 text-gold",
        className
      )}
      aria-pressed={saved}
      aria-label={saved ? "Remove bookmark" : "Bookmark this text"}
      title={saved ? "Remove bookmark" : "Bookmark this text"}
    >
      {saved ? (
        <Check className={compact ? "h-[18px] w-[18px]" : "h-4 w-4"} />
      ) : (
        <Bookmark className={compact ? "h-[18px] w-[18px]" : "h-4 w-4"} />
      )}
      {!compact && <span>{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}
