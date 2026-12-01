import { NextResponse } from "next/server";
import { getNextQueue, isValidVideoId } from "@/lib/innertube";
import { getIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!rateLimit(`music:next:${getIp(req)}`, 40, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const videoId = searchParams.get("videoId");
  if (!isValidVideoId(videoId)) {
    return NextResponse.json({ error: "Invalid videoId" }, { status: 400 });
  }

  try {
    const data = await getNextQueue(videoId);
    return NextResponse.json(data);
  } catch (err) {
    console.error("[music/next] error:", err);
    return NextResponse.json({ error: "Failed to load queue" }, { status: 502 });
  }
}
