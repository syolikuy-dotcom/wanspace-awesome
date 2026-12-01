import { NextResponse } from "next/server";
import { getCachedStreamTarget, isValidVideoId } from "@/lib/innertube";
import { getIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!rateLimit(`music:stream:${getIp(req)}`, 80, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const videoId = searchParams.get("v");
  if (!isValidVideoId(videoId)) {
    return NextResponse.json({ error: "Invalid videoId" }, { status: 400 });
  }

  const target = await getCachedStreamTarget(videoId);
  if (!target) {
    return NextResponse.json({ error: "Audio stream unavailable" }, { status: 404 });
  }

  const range = req.headers.get("range");
  const upstreamHeaders: Record<string, string> = {
    "User-Agent": target.userAgent,
  };
  if (range && /^bytes=\d*-\d*$/.test(range)) {
    upstreamHeaders.Range = range;
  }

  try {
    const upstream = await fetch(target.url, {
      headers: upstreamHeaders,
      signal: AbortSignal.timeout(15_000),
    });

    if (!upstream.ok && upstream.status !== 206) {
      return NextResponse.json({ error: "Upstream stream error" }, { status: 502 });
    }

    const headers = new Headers();
    const contentType = upstream.headers.get("content-type") || target.mimeType;
    const contentLength = upstream.headers.get("content-length");
    const contentRange = upstream.headers.get("content-range");
    const acceptRanges = upstream.headers.get("accept-ranges") || "bytes";

    headers.set("Content-Type", contentType);
    headers.set("Accept-Ranges", acceptRanges);
    headers.set("Cache-Control", "private, max-age=3600");
    if (contentLength) headers.set("Content-Length", contentLength);
    if (contentRange) headers.set("Content-Range", contentRange);

    return new Response(upstream.body, {
      status: upstream.status,
      headers,
    });
  } catch (err) {
    console.error("[music/stream] error:", err);
    return NextResponse.json({ error: "Stream failed" }, { status: 502 });
  }
}
