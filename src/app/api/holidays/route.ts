import { NextResponse } from "next/server";
import { getHebcalMonth } from "@/lib/hebcal";
import { CALENDAR_CACHE } from "@/lib/http";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const now = new Date();
  const year = Number(url.searchParams.get("year")) || now.getFullYear();
  const month = Number(url.searchParams.get("month")) || now.getMonth() + 1;
  if (year < 1900 || year > 2200 || month < 1 || month > 12) {
    return NextResponse.json({ error: "Invalid month." }, { status: 400 });
  }
  const data = await getHebcalMonth(year, month);
  return NextResponse.json(data, { headers: CALENDAR_CACHE });
}
