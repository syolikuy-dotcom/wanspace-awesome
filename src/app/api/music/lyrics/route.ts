import { NextResponse } from "next/server";
import { getLyrics, isValidVideoId } from "@/lib/innertube";
import { getIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!rateLimit(`music:lyrics:${getIp(req)}`, 30, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const videoId = searchParams.get("videoId");
  if (!isValidVideoId(videoId)) {
    return NextResponse.json({ error: "Invalid videoId" }, { status: 400 });
  }

  try {
    const data = await getLyrics(videoId);
    return NextResponse.json(data);
  } catch (err) {
    console.error("[music/lyrics] error:", err);
    return NextResponse.json({ lyrics: null, source: null });
  }
}
