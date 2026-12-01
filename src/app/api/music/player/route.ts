import { NextResponse } from "next/server";
import { isValidVideoId, resolveStream } from "@/lib/innertube";
import { getIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!rateLimit(`music:player:${getIp(req)}`, 40, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const videoId = searchParams.get("videoId");
  if (!isValidVideoId(videoId)) {
    return NextResponse.json({ error: "Invalid videoId" }, { status: 400 });
  }

  try {
    const resolved = await resolveStream(videoId);
    return NextResponse.json(resolved);
  } catch (err) {
    console.error("[music/player] error:", err);
    return NextResponse.json({ mode: "embed", videoId, reason: "Stream unavailable" });
  }
}
