import { NextResponse } from "next/server";
import { getCalendar } from "@/lib/sefaria";
import { apiError, CALENDAR_CACHE } from "@/lib/http";

export async function GET() {
  try {
    const data = await getCalendar();
    return NextResponse.json(data, { headers: CALENDAR_CACHE });
  } catch (error) {
    return apiError(error);
  }
}
