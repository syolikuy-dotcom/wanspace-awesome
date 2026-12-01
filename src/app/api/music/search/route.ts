import { NextResponse } from "next/server";
import { searchMusic, type SearchFilter } from "@/lib/innertube";
import { getIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_FILTERS = new Set<SearchFilter>(["songs", "videos", "all"]);

export async function GET(req: Request) {
  if (!rateLimit(`music:search:${getIp(req)}`, 40, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim().slice(0, 120);
  const rawFilter = (searchParams.get("filter") ?? "songs") as SearchFilter;
  const filter: SearchFilter = ALLOWED_FILTERS.has(rawFilter) ? rawFilter : "songs";

  if (!q) {
    return NextResponse.json({ error: "Search query is required" }, { status: 400 });
  }

  try {
    const tracks = await searchMusic(q, filter);
    return NextResponse.json({ tracks });
  } catch (err) {
    console.error("[music/search] error:", err);
    return NextResponse.json({ error: "Failed to search music" }, { status: 502 });
  }
}
