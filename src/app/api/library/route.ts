import { NextResponse } from "next/server";
import { searchLibrary } from "@/lib/library";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim();
  const limit = Math.min(50, Math.max(1, Number(url.searchParams.get("limit")) || 24));
  if (!q) return NextResponse.json({ results: [] });
  return NextResponse.json(
    { results: searchLibrary(q, limit) },
    { headers: { "Cache-Control": "public, s-maxage=3600" } }
  );
}
