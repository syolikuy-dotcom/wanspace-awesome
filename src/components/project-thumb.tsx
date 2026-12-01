import type { Project } from "@/data/site";

/**
 * Miniature browser previews modeled directly after each repository's real UI,
 * theme tokens, and layout architecture in syolikuy-dotcom's GitHub.
 */
export function ProjectThumb({ variant }: { variant: Project["thumb"] }) {
  if (variant === "panel") {
    // cmnty panel — dark slate server workspace (#0f141b / #141920), SSE ANSI console + Recharts area telemetry
    return (
      <div className="flex h-full select-none flex-col overflow-hidden bg-[#0e1319] text-[8px] text-zinc-200 sm:text-[9px]">
        {/* Top panel bar */}
        <div className="flex shrink-0 items-center justify-between border-b border-zinc-800/90 bg-[#141920] px-2.5 py-1.5">
          <div className="flex items-center gap-2">
            <span className="grid size-4 place-items-center rounded bg-zinc-100 text-[8px] font-bold text-zinc-900">c</span>
            <span className="font-semibold tracking-tight text-zinc-100">cmnty panel</span>
            <span className="text-zinc-600">/</span>
            <span className="font-mono text-zinc-300">api-server</span>
            <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[7px] font-semibold text-emerald-400">
              <span className="size-1 rounded-full bg-emerald-400" />
              Running
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span className="rounded bg-emerald-600/90 px-1.5 py-0.5 text-[7px] font-semibold text-white">Start</span>
            <span className="rounded bg-amber-500/90 px-1.5 py-0.5 text-[7px] font-semibold text-zinc-950">Restart</span>
            <span className="rounded bg-rose-600/90 px-1.5 py-0.5 text-[7px] font-semibold text-white">Stop</span>
          </div>
        </div>

        {/* Workspace body */}
        <div className="grid min-h-0 flex-1 grid-cols-[23%_1fr]">
          {/* Sidebar */}
          <div className="flex flex-col justify-between border-r border-zinc-800/80 bg-[#11161d] p-2">
            <div className="space-y-1">
              <div className="rounded bg-zinc-800/90 px-1.5 py-1 font-medium text-zinc-100">Console</div>
              <div className="px-1.5 py-0.5 text-zinc-400">Files</div>
              <div className="px-1.5 py-0.5 text-zinc-400">Settings</div>
              <div className="mt-1.5 border-t border-zinc-800/80 pt-1.5 text-zinc-500">Host</div>
              <div className="px-1.5 py-0.5 text-zinc-400">Admin</div>
            </div>
            <div className="rounded border border-zinc-800 bg-[#0b0f14] px-1.5 py-1 font-mono text-[7px] text-zinc-400">
              Node 22 · Py 3.12
            </div>
          </div>

          {/* Console + Recharts Telemetry */}
          <div className="flex min-w-0 flex-col gap-1.5 p-2">
            <div className="min-h-0 flex-1 overflow-hidden rounded-md border border-zinc-800/90 bg-[#090c10] p-2 font-mono text-[7.5px] leading-[1.45]">
              <p className="truncate">
                <span className="text-zinc-500">10:24:01</span>{" "}
                <span className="text-cyan-400">[INFO]</span>{" "}
                <span className="text-zinc-300">node index.js --port 3000</span>
              </p>
              <p className="truncate">
                <span className="text-zinc-500">10:24:02</span>{" "}
                <span className="text-emerald-400">[READY]</span>{" "}
                <span className="text-zinc-200">Listening on http://0.0.0.0:3000</span>
              </p>
              <p className="truncate">
                <span className="text-zinc-500">10:24:05</span>{" "}
                <span className="text-sky-400">GET</span>{" "}
                <span className="text-zinc-300">/api/servers/metrics</span>{" "}
                <span className="text-emerald-400">200</span>{" "}
                <span className="text-zinc-500">4ms</span>
              </p>
              <p className="truncate text-zinc-500">&gt; stdin ready_</p>
            </div>

            {/* Recharts-style telemetry strip */}
            <div className="grid shrink-0 grid-cols-3 gap-1.5">
              {[
                { label: "CPU", val: "2.4%", stroke: "#38bdf8", path: "M0,18 L12,15 L24,16 L36,9 L48,12 L60,7 L72,10" },
                { label: "RAM", val: "142 MiB", stroke: "#34d399", path: "M0,16 L12,14 L24,14 L36,11 L48,11 L60,9 L72,8" },
                { label: "NET", val: "18 KB/s", stroke: "#a78bfa", path: "M0,19 L12,12 L24,17 L36,10 L48,15 L60,8 L72,11" },
              ].map((m) => (
                <div key={m.label} className="rounded-md border border-zinc-800/80 bg-[#141920] px-2 py-1">
                  <div className="flex items-center justify-between text-[7px]">
                    <span className="text-zinc-400">{m.label}</span>
                    <span className="font-mono font-semibold text-zinc-200">{m.val}</span>
                  </div>
                  <svg viewBox="0 0 72 22" className="mt-0.5 h-3.5 w-full overflow-visible" aria-hidden="true">
                    <path d={m.path} fill="none" stroke={m.stroke} strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === "music") {
    // Archys Music (Lunarellys) — #070a0d obsidian + #2EE89B emerald mint crescent logo + glass player
    return (
      <div className="relative flex h-full select-none flex-col overflow-hidden bg-[#070a0d] text-[8px] text-slate-100 sm:text-[9px]">
        <div className="pointer-events-none absolute -right-8 -top-8 size-32 rounded-full bg-[#12d88a]/15 blur-xl" />
        <div className="grid min-h-0 flex-1 grid-cols-[28%_1fr]">
          {/* Sidebar */}
          <div className="flex flex-col gap-2 border-r border-white/10 bg-[#0d1318]/90 p-2">
            <div className="flex items-center gap-1.5">
              <span className="grid size-4 shrink-0 place-items-center rounded bg-[#0A0E11] ring-1 ring-white/10">
                <svg viewBox="0 0 36 36" className="size-3" aria-hidden="true">
                  <path d="M22.34 6.9A11.75 11.75 0 1 0 27.44 25.62A9.75 9.75 0 1 1 22.34 6.9Z" fill="#2EE89B" />
                  <rect x="21.25" y="10.75" width="2.8" height="11.5" rx="1.4" fill="#FFFFFF" />
                  <rect x="25.95" y="13.75" width="2.8" height="8.5" rx="1.4" fill="#FFFFFF" />
                </svg>
              </span>
              <span className="truncate font-bold tracking-tight text-white">Lunarellys</span>
            </div>
            <div className="space-y-1 text-[7.5px]">
              <div className="rounded-md bg-[#12d88a]/15 px-2 py-1 font-semibold text-[#34f5a4]">Home</div>
              <div className="px-2 py-0.5 text-slate-400">Explore</div>
              <div className="px-2 py-0.5 text-slate-400">Search</div>
              <div className="px-2 py-0.5 text-slate-400">Library</div>
            </div>
          </div>

          {/* Main viewport */}
          <div className="flex min-w-0 flex-col justify-between p-2.5">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">Quick Picks</span>
                <span className="rounded-full bg-[#12d88a]/15 px-1.5 py-0.5 font-mono text-[6.5px] text-[#34f5a4]">
                  InnerTube
                </span>
              </div>
              <div className="mt-2 space-y-1.5">
                {[
                  { title: "everything u are", artist: "Hindia", active: true, tint: "from-emerald-400 to-teal-700" },
                  { title: "Hati-Hati di Jalan", artist: "Tulus", active: false, tint: "from-sky-400 to-indigo-700" },
                  { title: "Backburner", artist: "NIKI", active: false, tint: "from-amber-400 to-rose-700" },
                ].map((t) => (
                  <div
                    key={t.title}
                    className={`flex items-center gap-2 rounded-lg border px-2 py-1 ${
                      t.active ? "border-[#12d88a]/40 bg-[#141e25]" : "border-white/5 bg-white/[0.03]"
                    }`}
                  >
                    <div className={`size-5 shrink-0 rounded bg-gradient-to-br ${t.tint}`} />
                    <div className="min-w-0 flex-1">
                      <p className={`truncate font-semibold leading-tight ${t.active ? "text-[#34f5a4]" : "text-slate-100"}`}>
                        {t.title}
                      </p>
                      <p className="truncate text-[6.5px] text-slate-400">{t.artist}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Glass Player Bar */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-white/10 bg-[#10161c]/95 px-2.5 py-1.5">
          <div className="flex min-w-0 items-center gap-2">
            <div className="size-5 shrink-0 rounded bg-gradient-to-br from-emerald-400 to-teal-700" />
            <div className="min-w-0">
              <p className="truncate text-[7.5px] font-semibold text-white">everything u are</p>
              <p className="truncate text-[6.5px] text-slate-400">Hindia · 2:14 / 3:57</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-1 w-12 overflow-hidden rounded-full bg-white/15">
              <span className="block h-full w-3/5 rounded-full bg-[#12d88a]" />
            </span>
            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#12d88a] text-[8px] font-bold text-[#070a0d]">
              ▶
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === "store") {
    // Nivo Premium — #f4f7fe clean light canvas, #2563eb electric royal blue brand, QRIS & instant products
    return (
      <div className="flex h-full select-none flex-col overflow-hidden bg-[#f4f7fe] text-[8px] text-[#0b1220] sm:text-[9px]">
        {/* Top Store Navbar */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#e3e9f6] bg-white/95 px-3 py-1.5">
          <div className="flex items-center gap-1.5">
            <span className="grid size-4 place-items-center rounded-md bg-gradient-to-b from-[#3b82f6] to-[#1d4ed8] text-[8px] font-extrabold text-white">
              N
            </span>
            <span className="font-bold tracking-tight text-[#0b1220]">Nivo Premium</span>
          </div>
          <div className="flex items-center gap-2 text-[7px] font-medium text-[#5d6a88]">
            <span className="text-[#2563eb]">Beranda</span>
            <span>Katalog</span>
            <span className="rounded-md bg-gradient-to-b from-[#3b82f6] to-[#1d4ed8] px-2 py-0.5 font-semibold text-white">
              Deposit
            </span>
          </div>
        </div>

        {/* Storefront Body */}
        <div className="flex min-h-0 flex-1 flex-col justify-between p-2.5">
          {/* KPI strip like Nivo-Premium index */}
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { label: "Terjual", val: "1,420", tone: "text-[#15803d] bg-[#e4f5ea]" },
              { label: "Sukses", val: "99.8%", tone: "text-[#1d4ed8] bg-[#e6eeff]" },
              { label: "Pelanggan", val: "640+", tone: "text-[#7e22ce] bg-[#f3e8ff]" },
              { label: "Online", val: "28", tone: "text-[#c2570c] bg-[#fdf0e1]" },
            ].map((k) => (
              <div key={k.label} className="rounded-lg border border-[#e3e9f6] bg-white px-1.5 py-1">
                <p className="truncate text-[6.5px] text-[#5d6a88]">{k.label}</p>
                <p className={`mt-0.5 inline-block rounded px-1 font-mono text-[7.5px] font-bold ${k.tone}`}>{k.val}</p>
              </div>
            ))}
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { name: "Alight Motion Pro", cat: "Editing · Instan", price: "Rp 12.000", badge: "QRIS Auto" },
              { name: "CapCut Pro 1 Bulan", cat: "Kreator · Garansi", price: "Rp 18.000", badge: "Stok 42" },
            ].map((item) => (
              <div key={item.name} className="rounded-xl border border-[#e3e9f6] bg-white p-2 shadow-sm">
                <div className="flex items-start justify-between gap-1">
                  <p className="truncate font-bold text-[#0b1220]">{item.name}</p>
                  <span className="shrink-0 rounded bg-[#e4f5ea] px-1 py-0.5 text-[6.5px] font-semibold text-[#15803d]">
                    {item.badge}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[7px] text-[#5d6a88]">{item.cat}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="font-mono text-[8px] font-bold text-[#1d4ed8]">{item.price}</span>
                  <span className="rounded-md bg-[#2563eb] px-1.5 py-0.5 text-[6.5px] font-semibold text-white">
                    Beli
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (variant === "api") {
    // Wanspace API — crisp monochrome header + live DemoTerminal curl/JSON response
    return (
      <div className="flex h-full select-none flex-col overflow-hidden bg-white text-[8px] text-slate-900 sm:text-[9px]">
        {/* Top bar matching Wanspace monochrome style */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-3 py-1.5">
          <div className="flex items-center gap-1.5">
            <span className="font-bold tracking-tight text-slate-950">WANSPACE API</span>
            <span className="font-mono text-[7px] text-slate-500">· 94 endpoints</span>
          </div>
          <div className="flex items-center gap-2 text-[7px] font-medium text-slate-600">
            <span>Docs</span>
            <span>Playground</span>
            <span className="rounded bg-slate-900 px-1.5 py-0.5 text-white">Status</span>
          </div>
        </div>

        {/* Split Hero + DemoTerminal */}
        <div className="grid min-h-0 flex-1 grid-cols-[42%_1fr] gap-2 bg-slate-50/70 p-2.5">
          <div className="flex flex-col justify-between">
            <div>
              <p className="text-[7px] font-semibold uppercase tracking-widest text-slate-500">No API Key</p>
              <p className="mt-1 text-[10px] font-bold leading-tight text-slate-950">Free REST API Platform</p>
              <p className="mt-1 text-[7px] leading-snug text-slate-600">
                10 kategori endpoint siap pakai + SSE status real-time.
              </p>
            </div>
            <div className="flex gap-1">
              <span className="rounded bg-slate-900 px-1.5 py-1 text-[7px] font-semibold text-white">Open Docs</span>
              <span className="rounded border border-slate-300 bg-white px-1.5 py-1 text-[7px] font-medium text-slate-800">
                CURL
              </span>
            </div>
          </div>

          {/* DemoTerminal */}
          <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-800 bg-zinc-950 p-2 font-mono text-[7px] leading-[1.4] text-zinc-300">
            <div className="mb-1 flex items-center justify-between border-b border-zinc-800 pb-1 text-[6.5px] text-zinc-500">
              <span>terminal</span>
              <span className="text-emerald-400">200 OK · 84ms</span>
            </div>
            <p className="truncate text-zinc-100">$ curl api.wanspace.biz.id/api/tools/weather</p>
            <p className="mt-1 text-zinc-400">{"{"}</p>
            <p className="pl-2">
              <span className="text-sky-400">&quot;status&quot;</span>: <span className="text-emerald-400">true</span>,
            </p>
            <p className="pl-2">
              <span className="text-sky-400">&quot;code&quot;</span>: <span className="text-amber-300">200</span>,
            </p>
            <p className="pl-2 truncate">
              <span className="text-sky-400">&quot;result&quot;</span>: {"{ "}
              <span className="text-emerald-300">&quot;city&quot;: &quot;Jakarta&quot;</span>
              {" }"}
            </p>
            <p className="text-zinc-400">{"}"}</p>
          </div>
        </div>
      </div>
    );
  }

  if (variant === "repo") {
    // RepoHub 2.2 — Authentic GitHub Primer Dark (#0d1117 canvas, #010409 header, #238636 btn, green contribution heatmap)
    const heatmap = [0, 1, 2, 3, 2, 4, 1, 0, 2, 4, 3, 2, 1, 3, 4, 2, 1, 0, 2, 3, 4, 3, 2, 4];
    const heatCls = ["bg-[#161b22]", "bg-[#0e4429]", "bg-[#006d32]", "bg-[#26a641]", "bg-[#39d353]"];
    return (
      <div className="flex h-full select-none flex-col overflow-hidden bg-[#0d1117] text-[8px] text-[#e6edf3] sm:text-[9px]">
        {/* Primer Top Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#30363d] bg-[#010409] px-2.5 py-1.5">
          <div className="flex items-center gap-1.5">
            <span className="grid size-4 place-items-center rounded-full bg-[#e6edf3] text-[8px] font-bold text-[#010409]">
              R
            </span>
            <span className="font-semibold text-white">RepoHub</span>
            <span className="text-[#6e7681]">/</span>
            <span className="font-mono text-[#4493f8]">syolikuy-dotcom</span>
          </div>
          <span className="rounded bg-[#238636] px-1.5 py-0.5 text-[7px] font-semibold text-white">+ Upload ZIP</span>
        </div>

        {/* Body */}
        <div className="grid min-h-0 flex-1 grid-cols-[36%_1fr] gap-2 p-2">
          {/* Left Repo List */}
          <div className="flex flex-col justify-between rounded-md border border-[#30363d] bg-[#161b22] p-2">
            <div>
              <p className="text-[7px] font-semibold text-[#8d96a0]">Top repositories</p>
              <div className="mt-1.5 space-y-1 font-mono text-[7px]">
                <p className="truncate text-[#4493f8]">panel</p>
                <p className="truncate text-[#4493f8]">Archys-Music</p>
                <p className="truncate text-[#4493f8]">Nivo-Premium</p>
                <p className="truncate text-[#8d96a0]">SnowyChat</p>
              </div>
            </div>
            <div className="rounded border border-[#30363d] bg-[#0d1117] px-1.5 py-0.5 text-[6.5px] text-[#3fb950]">
              AES-256-GCM Session
            </div>
          </div>

          {/* Right File Browser + Contribution Heatmap */}
          <div className="flex min-w-0 flex-col justify-between gap-1.5">
            <div className="rounded-md border border-[#30363d] bg-[#0d1117]">
              <div className="flex items-center justify-between border-b border-[#30363d] bg-[#161b22] px-2 py-1 text-[7px]">
                <span className="font-mono font-semibold text-white">main</span>
                <span className="text-[#8d96a0]">Atomic commit</span>
              </div>
              <div className="divide-y divide-[#21262d] px-2 font-mono text-[7px]">
                <div className="flex justify-between py-1">
                  <span className="text-[#e6edf3]">app/page.jsx</span>
                  <span className="text-[#8d96a0]">2m ago</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#e6edf3]">lib/github.js</span>
                  <span className="text-[#8d96a0]">1h ago</span>
                </div>
              </div>
            </div>

            {/* Heatmap */}
            <div className="rounded-md border border-[#30363d] bg-[#161b22] p-1.5">
              <div className="grid grid-cols-12 gap-0.5">
                {heatmap.map((lvl, idx) => (
                  <span key={idx} className={`aspect-square rounded-[2px] ${heatCls[lvl]}`} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // SnowyChat v2 — #080a12 midnight mesh with #ff6e8e pink / #6fe8ff cyan ice accents + HP/FOOD/PING stat cards + MC chat
  return (
    <div className="relative flex h-full select-none flex-col overflow-hidden bg-[#080a12] text-[8px] text-[#f3f6fb] sm:text-[9px]">
      {/* Mesh glow */}
      <div className="pointer-events-none absolute -left-8 -top-8 size-28 rounded-full bg-[#ff6e8e]/15 blur-xl" />
      <div className="pointer-events-none absolute -bottom-8 -right-8 size-28 rounded-full bg-[#6fe8ff]/15 blur-xl" />

      {/* Header */}
      <div className="relative flex shrink-0 items-center justify-between border-b border-[#6fe8ff]/20 bg-black/30 px-2.5 py-1.5 backdrop-blur">
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-[#3fe38a]" />
          <span className="font-bold tracking-tight text-white">SnowyAFK_01</span>
          <span className="text-[7px] text-[#8a90a3]">· ONLINE</span>
        </div>
        <span className="rounded-md border border-[#6fe8ff]/25 bg-[#6fe8ff]/10 px-1.5 py-0.5 text-[7px] font-bold text-[#6fe8ff]">
          14 Players
        </span>
      </div>

      {/* Stat Cards + Chat Log */}
      <div className="relative flex min-h-0 flex-1 flex-col gap-1.5 p-2">
        <div className="grid shrink-0 grid-cols-3 gap-1.5">
          <div className="relative overflow-hidden rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1">
            <span className="absolute inset-x-0 top-0 h-0.5 bg-[#f87171]" />
            <p className="text-[6.5px] text-[#8a90a3]">HP</p>
            <p className="font-mono text-[8px] font-bold text-white">20 / 20</p>
          </div>
          <div className="relative overflow-hidden rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1">
            <span className="absolute inset-x-0 top-0 h-0.5 bg-[#fb923c]" />
            <p className="text-[6.5px] text-[#8a90a3]">FOOD</p>
            <p className="font-mono text-[8px] font-bold text-white">20 / 20</p>
          </div>
          <div className="relative overflow-hidden rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1">
            <span className="absolute inset-x-0 top-0 h-0.5 bg-[#3fe38a]" />
            <p className="text-[6.5px] text-[#8a90a3]">PING</p>
            <p className="font-mono text-[8px] font-bold text-[#3fe38a]">22ms</p>
          </div>
        </div>

        {/* Live MC Chat */}
        <div className="min-h-0 flex-1 overflow-hidden rounded-lg border border-white/10 bg-black/35 p-2 font-mono text-[7px] leading-[1.45]">
          <p className="truncate">
            <span className="text-[#5b5f6e]">10:24:09</span>{" "}
            <span className="text-[#6fe8ff]">[Lobby]</span>{" "}
            <span className="text-slate-200">Connected via Mineflayer 1.21</span>
          </p>
          <p className="truncate">
            <span className="text-[#5b5f6e]">10:24:12</span>{" "}
            <span className="text-[#3fe38a]">[AFK]</span>{" "}
            <span className="text-slate-200">Anti-kick &amp; auto-eat active</span>
          </p>
          <p className="truncate">
            <span className="text-[#5b5f6e]">10:24:15</span>{" "}
            <span className="text-[#ff6e8e]">[Socket]</span>{" "}
            <span className="text-slate-300">&gt; /warp skyblock</span>
          </p>
        </div>
      </div>
    </div>
  );
}
