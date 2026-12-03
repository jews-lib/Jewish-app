import { NextResponse } from "next/server";
import { searchSefaria } from "@/lib/sefaria";
import { apiError, SEARCH_CACHE } from "@/lib/http";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim();
  const size = Math.min(50, Math.max(1, Number(url.searchParams.get("size")) || 20));
  const from = Math.max(0, Number(url.searchParams.get("from")) || 0);
  const category = (url.searchParams.get("category") || "").trim();

  if (!q) return NextResponse.json({ total: 0, hits: [] });

  try {
    const result = await searchSefaria(q, size, from);
    const hits = category
      ? result.hits.filter((hit) => hit.categories.includes(category))
      : result.hits;
    return NextResponse.json(
      { ...result, hits },
      { headers: SEARCH_CACHE }
    );
  } catch (error) {
    return apiError(error);
  }
}
