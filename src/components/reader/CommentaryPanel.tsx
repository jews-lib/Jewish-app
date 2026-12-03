"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Loader2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { CommentaryData, CommentaryGroup, TextData } from "@/lib/types";
import { truncate } from "@/lib/text";

export function CommentaryPanel({
  commentary,
  onClose,
  className,
}: {
  commentary: CommentaryData;
  onClose?: () => void;
  className?: string;
}) {
  const [selected, setSelected] = useState<CommentaryGroup | null>(null);
  const [text, setText] = useState<TextData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selected) {
      setText(null);
      setError("");
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError("");
    fetch(`/api/texts/${encodeURIComponent(selected.ref)}`)
      .then(async (response) => {
        if (!response.ok) {
          const data = (await response.json().catch(() => ({}))) as {
            error?: string;
          };
          throw new Error(data.error || "This commentary could not be opened.");
        }
        return (await response.json()) as TextData;
      })
      .then((data) => {
        if (!cancelled) setText(data);
      })
      .catch((reason: Error) => {
        if (!cancelled) setError(reason.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selected]);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-line bg-surface shadow-card",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          {selected && (
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="btn-icon -ml-2 shrink-0"
              aria-label="Back to commentators"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <div className="min-w-0">
            <div className="text-[9px] font-semibold uppercase tracking-[0.2em] text-gold">
              In the margins
            </div>
            <div className="truncate font-serif text-lg font-semibold text-ink">
              {selected ? selected.title : "Commentary"}
            </div>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="btn-icon shrink-0"
            aria-label="Close commentary"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="max-h-[calc(100vh-13rem)] overflow-y-auto">
        {!selected ? (
          <div className="p-3">
            {commentary.groups.length === 0 ? (
              <div className="px-2 py-8 text-center text-xs leading-5 text-muted">
                No linked commentary was found for this passage. Try a
                commentary in the library, or open the text in the{" "}
                <Link href="/study" className="font-medium text-gold hover:underline">
                  chavruta
                </Link>
                .
              </div>
            ) : (
              <>
                <div className="px-2 pb-2 pt-1 text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
                  {commentary.groups.length} commentators
                </div>
                <div className="space-y-0.5">
                  {commentary.groups.slice(0, 18).map((group) => (
                    <button
                      key={group.title}
                      type="button"
                      onClick={() => setSelected(group)}
                      className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-surface2"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-surface2 text-[10px] font-semibold text-gold">
                        {group.title.slice(0, 1)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-medium text-ink">
                          {group.title}
                        </span>
                        <span className="block truncate font-hebrew text-[11px] text-muted" dir="rtl">
                          {group.heTitle}
                        </span>
                      </span>
                      <span className="shrink-0 text-[10px] text-muted">
                        {group.count}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {commentary.connections.length > 0 && (
              <div className="mt-4 border-t border-line px-2 pt-3">
                <div className="pb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
                  Connected texts
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {commentary.connections.map((connection) => (
                    <span key={connection.category} className="chip text-[10px]">
                      {connection.category}
                      <span className="text-muted/60">{connection.count}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-hebrew text-lg leading-tight text-gold" dir="rtl">
                  {text?.heTitle || selected.heTitle}
                </div>
                <div className="mt-1 text-[10px] text-muted">{selected.ref}</div>
              </div>
              <Link
                href={`/read/${encodeURIComponent(selected.ref)}`}
                className="btn-icon shrink-0"
                aria-label="Open commentary in the full reader"
                title="Open in reader"
              >
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            {loading ? (
              <div className="mt-4 space-y-3">
                <div className="skeleton h-4 w-full" />
                <div className="skeleton h-4 w-5/6" />
                <div className="skeleton h-4 w-4/6" />
                <div className="skeleton h-4 w-full" />
              </div>
            ) : error ? (
              <div className="mt-4 rounded-xl border border-wine/20 bg-wine/5 p-3 text-xs leading-5 text-wine">
                {error}
              </div>
            ) : text ? (
              <div className="mt-4 space-y-4">
                {text.segments.map((segment, index) => (
                  <div key={index} className="border-b border-line/60 pb-4 last:border-0 last:pb-0">
                    {segment.he && (
                      <div
                        className="hebrew-text text-[15px] leading-8 text-ink"
                        dangerouslySetInnerHTML={{ __html: segment.he }}
                      />
                    )}
                    {segment.en && (
                      <div className="mt-2 font-serif text-[14px] leading-6 text-muted">
                        {truncate(segment.en, 1200)}
                      </div>
                    )}
                  </div>
                ))}
                <div className="pt-1 text-[10px] text-muted">
                  {text.versionTitle}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
