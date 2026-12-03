import { NextResponse } from "next/server";
import { getCommentary } from "@/lib/sefaria";
import { apiError, TEXT_CACHE } from "@/lib/http";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ ref: string[] }> }
) {
  const { ref } = await params;
  try {
    const data = await getCommentary((ref || []).join("/"));
    return NextResponse.json(data, { headers: TEXT_CACHE });
  } catch (error) {
    return apiError(error);
  }
}
