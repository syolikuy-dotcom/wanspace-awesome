import type { Project } from "@/data/site";

/** Visual mini-UI untuk kartu project sesuai domain masing-masing. */
export function ProjectThumb({ variant }: { variant: Project["thumb"] }) {
  if (variant === "music") {
    return (
      <div className="flex h-full flex-col justify-between bg-zinc-950 p-4 text-zinc-200">
        <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-widest text-zinc-500">
          <span>InnerTube</span>
          <span>24-bit Stream</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="grid size-12 shrink-0 place-items-center rounded-xl border border-zinc-800 bg-zinc-900">
            <div className="flex h-5 items-end gap-0.5">
              {[45, 90, 65, 100, 55].map((h, i) => (
                <span key={i} className="w-1 rounded-full bg-zinc-100" style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="h-2.5 w-28 rounded bg-zinc-200" />
            <div className="h-2 w-20 rounded bg-zinc-700" />
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="h-1 w-full overflow-hidden rounded-full bg-zinc-800">
            <div className="h-full w-2/3 rounded-full bg-zinc-100" />
          </div>
          <div className="flex justify-between font-mono text-[8px] text-zinc-500">
            <span>02:14</span>
            <span>03:42</span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === "bot") {
    return (
      <div className="flex h-full flex-col justify-between bg-zinc-950 p-4 font-mono text-[10px] text-zinc-300">
        <div className="flex items-center justify-between text-[9px] text-zinc-500">
          <span>Socket.IO · Mineflayer</span>
          <span>20 TPS</span>
        </div>
        <div className="space-y-1.5 rounded-xl border border-zinc-800 bg-zinc-900/70 p-2.5">
          <p className="truncate text-zinc-400">[bot] Connected to survival.node</p>
          <p className="truncate text-emerald-400">[afk] Anti-kick routine active</p>
          <p className="truncate text-zinc-200">&gt; /warp hub</p>
        </div>
        <div className="flex gap-2">
          <span className="h-2 w-12 rounded bg-zinc-800" />
          <span className="h-2 w-16 rounded bg-zinc-700" />
        </div>
      </div>
    );
  }

  if (variant === "api") {
    return (
      <div className="h-full bg-zinc-950 p-4 font-mono text-[10px] leading-5 text-zinc-400">
        <div className="mb-2 flex items-center justify-between text-[9px] text-zinc-500">
          <span>94 Endpoints</span>
          <span>SSE Live</span>
        </div>
        <p><span className="text-emerald-400">GET</span> /api/music/search</p>
        <p><span className="text-sky-400">GET</span> /api/tools/qr</p>
        <p><span className="text-emerald-400">GET</span> /api/status/stream</p>
        <p className="mt-2 text-zinc-600">{"{ \"status\": true, \"code\": 200 }"}</p>
      </div>
    );
  }

  if (variant === "repo") {
    return (
      <div className="flex h-full flex-col justify-between bg-zinc-950 p-4 font-mono text-[10px] text-zinc-300">
        <div className="flex items-center justify-between text-[9px] text-zinc-500">
          <span>syolikuy-dotcom / main</span>
          <span>AES-256</span>
        </div>
        <div className="space-y-1.5 rounded-xl border border-zinc-800 bg-zinc-900/60 p-2.5">
          <div className="flex items-center justify-between text-zinc-300">
            <span>src/app/page.tsx</span>
            <span className="text-zinc-500">2m</span>
          </div>
          <div className="flex items-center justify-between text-zinc-400">
            <span>src/lib/github.ts</span>
            <span className="text-zinc-500">1h</span>
          </div>
          <div className="flex items-center justify-between text-zinc-500">
            <span>package.json</span>
            <span>3d</span>
          </div>
        </div>
        <div className="flex items-center justify-between text-[9px] text-zinc-500">
          <span>ZIP Atomic Push</span>
          <span>Vercel Ready</span>
        </div>
      </div>
    );
  }

  if (variant === "store") {
    return (
      <div className="grid h-full grid-cols-[30%_1fr] bg-zinc-950">
        <div className="space-y-2 border-r border-zinc-800 p-3">
          <div className="h-2.5 w-12 rounded bg-zinc-400" />
          <div className="h-2 w-10 rounded bg-zinc-800" />
          <div className="h-2 w-11 rounded bg-zinc-800" />
          <div className="h-2 w-9 rounded bg-zinc-800" />
        </div>
        <div className="flex flex-col justify-between p-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-md border border-zinc-800 bg-zinc-900 p-2">
              <div className="h-1.5 w-8 rounded bg-zinc-600" />
              <div className="mt-2 h-2.5 w-12 rounded bg-zinc-200" />
            </div>
            <div className="rounded-md border border-zinc-800 bg-zinc-900 p-2">
              <div className="h-1.5 w-8 rounded bg-zinc-600" />
              <div className="mt-2 h-2.5 w-10 rounded bg-emerald-400/80" />
            </div>
          </div>
          <div className="flex items-center justify-between rounded-md border border-zinc-800 bg-zinc-900/70 px-2.5 py-1.5 font-mono text-[9px] text-zinc-400">
            <span>QRIS Checkout</span>
            <span className="text-emerald-400">PAID</span>
          </div>
        </div>
      </div>
    );
  }

  // panel (cmnty panel)
  return (
    <div className="grid h-full grid-cols-[28%_1fr] bg-zinc-950">
      <div className="space-y-2 border-r border-zinc-800 p-3">
        <div className="h-2 w-10 rounded bg-zinc-400" />
        <div className="h-2 w-12 rounded bg-zinc-800" />
        <div className="h-2 w-9 rounded bg-zinc-800" />
        <div className="h-2 w-11 rounded bg-zinc-800" />
      </div>
      <div className="flex flex-col justify-between p-3">
        <div className="space-y-1 font-mono text-[9px] text-zinc-400">
          <p className="text-emerald-400">[node] listening :3000</p>
          <p className="text-zinc-500">[py] uvicorn worker ready</p>
        </div>
        <div className="flex h-11 items-end gap-1.5">
          {[35, 68, 52, 88, 62, 78, 50, 84].map((h, i) => (
            <div key={i} className="flex-1 rounded-sm bg-zinc-300/85" style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
    </div>
  );
}
