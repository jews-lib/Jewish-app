"use client";

import { useEffect, useState } from "react";
import { formatEnglishHebrewDate, formatGregorianDate, formatHebrewDate } from "@/lib/text";

export function HebrewDate({
  className,
  showEnglish = true,
  showGregorian = false,
}: {
  className?: string;
  showEnglish?: boolean;
  showGregorian?: boolean;
}) {
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    setToday(new Date());
  }, []);

  if (!today) {
    return (
      <div className={className}>
        <div className="skeleton h-7 w-40" />
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="font-hebrew text-2xl leading-tight text-ink">
        {formatHebrewDate(today)}
      </div>
      {showEnglish && (
        <div className="mt-1 text-xs font-medium uppercase tracking-[0.14em] text-muted">
          {formatEnglishHebrewDate(today)}
        </div>
      )}
      {showGregorian && (
        <div className="mt-1 text-xs text-muted">{formatGregorianDate(today)}</div>
      )}
    </div>
  );
}
