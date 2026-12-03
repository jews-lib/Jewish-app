import type { HebcalEvent } from "./types";

interface RawHebcalItem {
  date?: string;
  title?: string;
  hebrew?: string;
  category?: string;
  subcat?: string;
  memo?: string;
}

interface RawHebcalResponse {
  items?: RawHebcalItem[];
}

export interface HebcalMonth {
  year: number;
  month: number;
  items: HebcalEvent[];
}

export async function getHebcalMonth(
  year: number,
  month: number
): Promise<HebcalMonth> {
  const url = `https://www.hebcal.com/hebcal?v=1&cfg=json&year=${year}&month=${month}&maj=on&min=on&mod=on&nx=on&i=on`;
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(12_000),
      next: { revalidate: 86_400 },
    });
    if (!response.ok) return { year, month, items: [] };
    const json = (await response.json()) as RawHebcalResponse;
    const items = (json.items || [])
      .filter((item) => item.date && item.title)
      .map((item) => ({
        date: item.date as string,
        title: item.title as string,
        hebrew: item.hebrew || "",
        category: item.category || "holiday",
        subcat: item.subcat,
        memo: item.memo,
      }));
    return { year, month, items };
  } catch {
    return { year, month, items: [] };
  }
}
