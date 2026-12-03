import { NextResponse } from "next/server";
import { getNameCompletions } from "@/lib/sefaria";
import { TEXT_CACHE } from "@/lib/http";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim();
  const results = await getNameCompletions(q);
  return NextResponse.json({ results }, { headers: TEXT_CACHE });
}
