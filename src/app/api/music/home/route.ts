import { NextResponse } from "next/server";
import { getHomeMusic } from "@/lib/innertube";
import { getIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!rateLimit(`music:home:${getIp(req)}`, 30, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  try {
    const data = await getHomeMusic();
    return NextResponse.json(data);
  } catch (err) {
    console.error("[music/home] error:", err);
    return NextResponse.json({ error: "Failed to load music feed" }, { status: 502 });
  }
}
