import { NextResponse } from "next/server";
import { SefariaError } from "./sefaria";

export function apiError(error: unknown) {
  if (error instanceof SefariaError) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status }
    );
  }
  console.error(error);
  return NextResponse.json(
    { error: "Something went wrong while opening the library." },
    { status: 500 }
  );
}

export const TEXT_CACHE = {
  "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
};

export const SEARCH_CACHE = {
  "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
};

export const CALENDAR_CACHE = {
  "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
};
