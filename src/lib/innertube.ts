export type MusicTrack = {
  videoId: string;
  title: string;
  artist: string;
  album?: string;
  duration: string;
  durationSeconds: number;
  thumbnail: string;
  isExplicit?: boolean;
};

export type SearchFilter = "songs" | "videos" | "all";

export type HomeSection = {
  title: string;
  tracks: MusicTrack[];
};

export type ResolvedStream =
  | {
      mode: "audio";
      videoId: string;
      streamUrl: string;
      mimeType: string;
      durationSeconds: number;
      clientName: string;
    }
  | {
      mode: "embed";
      videoId: string;
      reason: string;
    };

const MUSIC_API = "https://music.youtube.com/youtubei/v1";
const YT_API = "https://www.youtube.com/youtubei/v1";

const VIDEO_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const LYRICS_BROWSE_RE = /^MPLYt[a-zA-Z0-9_-]{4,80}$/;

const SEARCH_PARAMS: Record<SearchFilter, string> = {
  songs: "EgWKAQIIAWoKEAkQBRAKEAMQBA%3D%3D",
  videos: "EgWKAQIQAWoKEAkQChAFEAMQBA%3D%3D",
  all: "",
};

/**
 * InnerTube client profiles aligned with Metrolist / InnerTubeX.
 */
const WEB_REMIX_CLIENT = {
  clientName: "WEB_REMIX",
  clientVersion: "1.20260707.12.00",
  clientId: "67",
  userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0",
};

const PLAYBACK_CLIENTS = [
  {
    clientName: "ANDROID_VR",
    clientVersion: "1.65.10",
    clientId: "28",
    userAgent:
      "com.google.android.apps.youtube.vr.oculus/1.65.10 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) gzip",
    extra: {
      osName: "Android",
      osVersion: "12L",
      deviceMake: "Oculus",
      deviceModel: "Quest 3",
      androidSdkVersion: "32",
    },
  },
  {
    clientName: "IOS",
    clientVersion: "20.10.4",
    clientId: "5",
    userAgent: "com.google.ios.youtube/20.10.4 (iPhone16,2; U; CPU iOS 18_3_2 like Mac OS X;)",
    extra: {
      osName: "iPhone",
      osVersion: "18.3.2.22D82",
      deviceMake: "Apple",
      deviceModel: "iPhone16,2",
      platform: "MOBILE",
    },
  },
  {
    clientName: "VISIONOS",
    clientVersion: "1.02",
    clientId: "101",
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 15_7_3) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15",
    extra: {
      osName: "visionOS",
      osVersion: "26.5.23O471",
      deviceMake: "Apple",
      deviceModel: "RealityDevice17,1",
    },
  },
] as const;

// In-memory caches for serverless runtime
let cachedVisitorData: { value: string; expiresAt: number } | null = null;
const streamCache = new Map<
  string,
  { url: string; mimeType: string; userAgent: string; durationSeconds: number; clientName: string; expiresAt: number }
>();

export function isValidVideoId(id: string | null | undefined): id is string {
  return typeof id === "string" && VIDEO_ID_RE.test(id);
}

export function isValidLyricsBrowseId(id: string | null | undefined): id is string {
  return typeof id === "string" && LYRICS_BROWSE_RE.test(id);
}

type JsonRecord = Record<string, unknown>;

function asRecord(val: unknown): JsonRecord | null {
  return val && typeof val === "object" && !Array.isArray(val) ? (val as JsonRecord) : null;
}

function asArray(val: unknown): unknown[] {
  return Array.isArray(val) ? val : [];
}

function readRunsText(node: unknown): string {
  const rec = asRecord(node);
  if (!rec) return "";
  if (typeof rec.simpleText === "string") return rec.simpleText;
  const runs = asArray(rec.runs);
  return runs.map((r) => String(asRecord(r)?.text ?? "")).join("");
}

function parseDurationSeconds(text: string): number {
  const cleaned = text.trim();
  if (!/^\d{1,2}(:\d{2}){1,2}$/.test(cleaned)) return 0;
  const parts = cleaned.split(":").map(Number);
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] * 3600 + parts[1] * 60 + parts[2];
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const s = Math.floor(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  return `${m}:${String(rem).padStart(2, "0")}`;
}

function upscaleThumbnail(thumbs: unknown[], videoId: string): string {
  const list = thumbs
    .map((t) => asRecord(t))
    .filter((t): t is JsonRecord => Boolean(t && typeof t.url === "string"));

  const best = list[list.length - 1]?.url;
  if (typeof best === "string" && best.startsWith("https://")) {
    if (best.includes("googleusercontent.com")) {
      return best.replace(/=w\d+-h\d+[^&\s]*/i, "=w544-h544-l90-rj");
    }
    return best;
  }
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

async function getVisitorData(): Promise<string | undefined> {
  if (cachedVisitorData && cachedVisitorData.expiresAt > Date.now()) {
    return cachedVisitorData.value;
  }
  try {
    const res = await fetch(`${MUSIC_API}/visitor_id?prettyPrint=false`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": WEB_REMIX_CLIENT.userAgent,
      },
      body: JSON.stringify({
        context: {
          client: {
            clientName: WEB_REMIX_CLIENT.clientName,
            clientVersion: WEB_REMIX_CLIENT.clientVersion,
          },
        },
      }),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return undefined;
    const data = (await res.json()) as JsonRecord;
    const vd = asRecord(data.responseContext)?.visitorData;
    if (typeof vd === "string" && vd.length > 0) {
      cachedVisitorData = { value: vd, expiresAt: Date.now() + 25 * 60_000 };
      return vd;
    }
  } catch {
    /* ignore */
  }
  return undefined;
}

async function ytMusicPost(endpoint: string, body: JsonRecord, gl = "ID"): Promise<JsonRecord> {
  const visitorData = await getVisitorData();
  const res = await fetch(`${MUSIC_API}/${endpoint}?prettyPrint=false`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-YouTube-Client-Name": WEB_REMIX_CLIENT.clientId,
      "X-YouTube-Client-Version": WEB_REMIX_CLIENT.clientVersion,
      Origin: "https://music.youtube.com",
      Referer: "https://music.youtube.com/",
      "User-Agent": WEB_REMIX_CLIENT.userAgent,
      ...(visitorData ? { "X-Goog-Visitor-Id": visitorData } : {}),
    },
    body: JSON.stringify({
      context: {
        client: {
          clientName: WEB_REMIX_CLIENT.clientName,
          clientVersion: WEB_REMIX_CLIENT.clientVersion,
          hl: "en",
          gl,
          ...(visitorData ? { visitorData } : {}),
        },
        user: { lockedSafetyMode: false },
        request: { useSsl: true },
      },
      ...body,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    throw new Error(`InnerTube ${endpoint} HTTP ${res.status}`);
  }
  return (await res.json()) as JsonRecord;
}

function parseResponsiveItem(item: unknown): MusicTrack | null {
  const r = asRecord(asRecord(item)?.musicResponsiveListItemRenderer);
  if (!r) return null;

  const overlayPlay = asRecord(
    asRecord(asRecord(asRecord(r.overlay)?.musicItemThumbnailOverlayRenderer)?.content)?.musicPlayButtonRenderer,
  );
  const watchEndpoint =
    asRecord(asRecord(overlayPlay?.playNavigationEndpoint)?.watchEndpoint) ??
    asRecord(asRecord(r.navigationEndpoint)?.watchEndpoint);

  const flexCols = asArray(r.flexColumns);
  const col0Runs = asArray(
    asRecord(asRecord(asRecord(flexCols[0])?.musicResponsiveListItemFlexColumnRenderer)?.text)?.runs,
  );
  const col0Endpoint = asRecord(asRecord(asRecord(col0Runs[0])?.navigationEndpoint)?.watchEndpoint);

  const videoId =
    (typeof watchEndpoint?.videoId === "string" && watchEndpoint.videoId) ||
    (typeof col0Endpoint?.videoId === "string" && col0Endpoint.videoId) ||
    (asRecord(r.playlistItemData)?.videoId as string | undefined);

  if (!isValidVideoId(videoId)) return null;

  const title = col0Runs.map((x) => String(asRecord(x)?.text ?? "")).join("").trim();
  if (!title) return null;

  const col1Runs = asArray(
    asRecord(asRecord(asRecord(flexCols[1])?.musicResponsiveListItemFlexColumnRenderer)?.text)?.runs,
  );
  const col2Runs = asArray(
    asRecord(asRecord(asRecord(flexCols[2])?.musicResponsiveListItemFlexColumnRenderer)?.text)?.runs,
  );

  let artist = "";
  let album: string | undefined;
  let duration = "";

  const cleanTokens = col1Runs
    .map((run) => {
      const rr = asRecord(run);
      const t = String(rr?.text ?? "").trim();
      const pageType =
        asRecord(
          asRecord(asRecord(asRecord(rr?.navigationEndpoint)?.browseEndpoint)?.browseEndpointContextSupportedConfigs)
            ?.browseEndpointContextMusicConfig,
        )?.pageType ?? null;
      return { text: t, pageType: typeof pageType === "string" ? pageType : null };
    })
    .filter((tok) => tok.text && tok.text !== "•" && tok.text !== "·" && tok.text !== "&" && tok.text !== ",");

  const artistParts: string[] = [];
  for (const tok of cleanTokens) {
    if (/^\d{1,2}(:\d{2}){1,2}$/.test(tok.text)) {
      duration = tok.text;
    } else if (tok.pageType === "MUSIC_PAGE_TYPE_ALBUM") {
      album = tok.text;
    } else if (tok.pageType === "MUSIC_PAGE_TYPE_ARTIST" || tok.pageType === "MUSIC_PAGE_TYPE_USER_CHANNEL") {
      artistParts.push(tok.text);
    } else if (!["Song", "Video", "Single", "EP"].includes(tok.text) && artistParts.length === 0 && !/views|plays/i.test(tok.text)) {
      artistParts.push(tok.text);
    }
  }

  if (!duration) {
    for (const run of col2Runs) {
      const t = String(asRecord(run)?.text ?? "").trim();
      if (/^\d{1,2}(:\d{2}){1,2}$/.test(t)) {
        duration = t;
        break;
      }
    }
  }

  const fixedCols = asArray(r.fixedColumns);
  if (!duration && fixedCols.length > 0) {
    const fixedText = readRunsText(
      asRecord(asRecord(fixedCols[0])?.musicResponsiveListItemFixedColumnRenderer)?.text,
    ).trim();
    if (/^\d{1,2}(:\d{2}){1,2}$/.test(fixedText)) duration = fixedText;
  }

  artist = artistParts.join(", ") || "YouTube Music";
  const thumbs = asArray(asRecord(asRecord(asRecord(r.thumbnail)?.musicThumbnailRenderer)?.thumbnail)?.thumbnails);
  const badges = asArray(r.badges);
  const isExplicit = badges.some(
    (b) => asRecord(asRecord(b)?.musicInlineBadgeRenderer)?.icon && JSON.stringify(b).includes("EXPLICIT"),
  );

  return {
    videoId,
    title,
    artist,
    ...(album ? { album } : {}),
    duration: duration || "3:30",
    durationSeconds: parseDurationSeconds(duration),
    thumbnail: upscaleThumbnail(thumbs, videoId),
    ...(isExplicit ? { isExplicit } : {}),
  };
}

function parseTwoRowItem(item: unknown): MusicTrack | null {
  const r = asRecord(asRecord(item)?.musicTwoRowItemRenderer);
  if (!r) return null;
  const watchEndpoint = asRecord(asRecord(r.navigationEndpoint)?.watchEndpoint);
  const videoId = watchEndpoint?.videoId;
  if (!isValidVideoId(typeof videoId === "string" ? videoId : undefined)) return null;

  const title = readRunsText(r.title).trim();
  if (!title) return null;

  const subRuns = asArray(asRecord(r.subtitle)?.runs)
    .map((x) => String(asRecord(x)?.text ?? "").trim())
    .filter((t) => t && t !== "•" && t !== "·");
  const artist = subRuns.filter((t) => !/views|plays|Song|Video/i.test(t)).join(", ") || "YouTube Music";

  const thumbs = asArray(
    asRecord(asRecord(asRecord(r.thumbnailRenderer)?.musicThumbnailRenderer)?.thumbnail)?.thumbnails,
  );

  return {
    videoId: videoId as string,
    title,
    artist,
    duration: "",
    durationSeconds: 0,
    thumbnail: upscaleThumbnail(thumbs, videoId as string),
  };
}

function parsePlaylistPanelItem(item: unknown): MusicTrack | null {
  const r = asRecord(asRecord(item)?.playlistPanelVideoRenderer);
  if (!r) return null;
  const videoId = r.videoId;
  if (!isValidVideoId(typeof videoId === "string" ? videoId : undefined)) return null;

  const title = readRunsText(r.title).trim();
  if (!title) return null;

  const bylineRuns = asArray(asRecord(r.longBylineText ?? r.shortBylineText)?.runs);
  const artistParts: string[] = [];
  let album: string | undefined;

  for (const run of bylineRuns) {
    const rr = asRecord(run);
    const t = String(rr?.text ?? "").trim();
    if (!t || t === "•" || t === "·" || t === "&" || t === ",") continue;
    const pageType = asRecord(
      asRecord(asRecord(asRecord(rr?.navigationEndpoint)?.browseEndpoint)?.browseEndpointContextSupportedConfigs)
        ?.browseEndpointContextMusicConfig,
    )?.pageType;
    if (pageType === "MUSIC_PAGE_TYPE_ALBUM") album = t;
    else if (pageType === "MUSIC_PAGE_TYPE_ARTIST" || pageType === "MUSIC_PAGE_TYPE_USER_CHANNEL") {
      artistParts.push(t);
    } else if (!/^\d{4}$/.test(t) && !/views|plays/i.test(t) && artistParts.length === 0) {
      artistParts.push(t);
    }
  }

  const duration = readRunsText(r.lengthText).trim();
  const thumbs = asArray(asRecord(r.thumbnail)?.thumbnails);

  return {
    videoId: videoId as string,
    title,
    artist: artistParts.join(", ") || "YouTube Music",
    ...(album ? { album } : {}),
    duration: duration || "0:00",
    durationSeconds: parseDurationSeconds(duration),
    thumbnail: upscaleThumbnail(thumbs, videoId as string),
  };
}

function dedupeTracks(tracks: MusicTrack[]): MusicTrack[] {
  const seen = new Set<string>();
  const out: MusicTrack[] = [];
  for (const t of tracks) {
    if (!seen.has(t.videoId)) {
      seen.add(t.videoId);
      out.push(t);
    }
  }
  return out;
}

export async function searchMusic(query: string, filter: SearchFilter = "songs"): Promise<MusicTrack[]> {
  const params = SEARCH_PARAMS[filter] ?? SEARCH_PARAMS.songs;
  const data = await ytMusicPost("search", {
    query,
    ...(params ? { params } : {}),
  });

  const tabs = asArray(asRecord(asRecord(data.contents)?.tabbedSearchResultsRenderer)?.tabs);
  const sections = asArray(
    asRecord(asRecord(asRecord(asRecord(tabs[0])?.tabRenderer)?.content)?.sectionListRenderer)?.contents,
  );

  const tracks: MusicTrack[] = [];
  for (const sec of sections) {
    const secRec = asRecord(sec);
    const shelf = asRecord(secRec?.musicShelfRenderer);
    if (shelf) {
      for (const item of asArray(shelf.contents)) {
        const parsed = parseResponsiveItem(item);
        if (parsed) tracks.push(parsed);
      }
    }
    const card = asRecord(secRec?.musicCardShelfRenderer);
    if (card) {
      for (const item of asArray(card.contents)) {
        const parsed = parseResponsiveItem(item);
        if (parsed) tracks.push(parsed);
      }
    }
  }

  return dedupeTracks(tracks).slice(0, 30);
}

export async function getSearchSuggestions(input: string): Promise<string[]> {
  const data = await ytMusicPost("music/get_search_suggestions", { input });
  const contents = asArray(data.contents);
  const suggestions: string[] = [];

  for (const sec of contents) {
    const renderer = asRecord(asRecord(sec)?.searchSuggestionsSectionRenderer);
    if (!renderer) continue;
    for (const item of asArray(renderer.contents)) {
      const s = asRecord(asRecord(item)?.searchSuggestionRenderer);
      if (!s) continue;
      const text = readRunsText(s.suggestion).trim();
      if (text && !suggestions.includes(text)) suggestions.push(text);
    }
  }

  return suggestions.slice(0, 8);
}

export async function getHomeMusic(): Promise<{ sections: HomeSection[]; tracks: MusicTrack[] }> {
  const sections: HomeSection[] = [];

  const collectFromBrowse = (data: JsonRecord) => {
    const tabs = asArray(asRecord(asRecord(data.contents)?.singleColumnBrowseResultsRenderer)?.tabs);
    const shelfList = asArray(
      asRecord(asRecord(asRecord(asRecord(tabs[0])?.tabRenderer)?.content)?.sectionListRenderer)?.contents,
    );

    for (const node of shelfList) {
      const rec = asRecord(node);
      const carousel = asRecord(rec?.musicCarouselShelfRenderer);
      if (carousel) {
        const title =
          readRunsText(asRecord(asRecord(carousel.header)?.musicCarouselShelfBasicHeaderRenderer)?.title).trim() ||
          "Recommended";
        const items: MusicTrack[] = [];
        for (const item of asArray(carousel.contents)) {
          const parsed = parseResponsiveItem(item) ?? parseTwoRowItem(item);
          if (parsed) items.push(parsed);
        }
        const unique = dedupeTracks(items);
        if (unique.length > 0) sections.push({ title, tracks: unique.slice(0, 12) });
      }

      const shelf = asRecord(rec?.musicShelfRenderer);
      if (shelf) {
        const title = readRunsText(shelf.title).trim() || "Trending";
        const items: MusicTrack[] = [];
        for (const item of asArray(shelf.contents)) {
          const parsed = parseResponsiveItem(item);
          if (parsed) items.push(parsed);
        }
        const unique = dedupeTracks(items);
        if (unique.length > 0) sections.push({ title, tracks: unique.slice(0, 12) });
      }
    }
  };

  try {
    const [homeRes, chartsRes] = await Promise.allSettled([
      ytMusicPost("browse", { browseId: "FEmusic_home" }),
      ytMusicPost("browse", { browseId: "FEmusic_charts" }),
    ]);
    if (homeRes.status === "fulfilled") collectFromBrowse(homeRes.value);
    if (chartsRes.status === "fulfilled") collectFromBrowse(chartsRes.value);
  } catch {
    /* ignore */
  }

  let allTracks = dedupeTracks(sections.flatMap((s) => s.tracks));
  if (allTracks.length === 0) {
    // Fallback query if home browse returns empty shelves
    const fallback = await searchMusic("top hits indonesia", "songs").catch(() => []);
    allTracks = fallback;
    if (fallback.length > 0) {
      sections.push({ title: "Quick Picks", tracks: fallback.slice(0, 12) });
    }
  }

  return { sections: sections.slice(0, 4), tracks: allTracks.slice(0, 24) };
}

export async function getNextQueue(
  videoId: string,
): Promise<{ tracks: MusicTrack[]; lyricsBrowseId: string | null }> {
  const data = await ytMusicPost("next", {
    videoId,
    playlistId: `RDAMVM${videoId}`,
    isAudioOnly: true,
    enablePersistentPlaylistPanel: true,
  });

  const tabs = asArray(
    asRecord(
      asRecord(asRecord(asRecord(data.contents)?.singleColumnMusicWatchNextResultsRenderer)?.tabbedRenderer)
        ?.watchNextTabbedResultsRenderer,
    )?.tabs,
  );

  const queueContents = asArray(
    asRecord(
      asRecord(asRecord(asRecord(asRecord(tabs[0])?.tabRenderer)?.content)?.musicQueueRenderer)?.content,
    )?.playlistPanelRenderer
      ? asRecord(
          asRecord(
            asRecord(asRecord(asRecord(tabs[0])?.tabRenderer)?.content)?.musicQueueRenderer,
          )?.content,
        )?.playlistPanelRenderer
      : null,
  );
  void queueContents;

  const panelContents = asArray(
    asRecord(
      asRecord(
        asRecord(asRecord(asRecord(asRecord(tabs[0])?.tabRenderer)?.content)?.musicQueueRenderer)?.content,
      )?.playlistPanelRenderer,
    )?.contents,
  );

  const tracks: MusicTrack[] = [];
  for (const item of panelContents) {
    const parsed = parsePlaylistPanelItem(item);
    if (parsed) tracks.push(parsed);
  }

  let lyricsBrowseId: string | null = null;
  for (const tab of tabs) {
    const bid = asRecord(asRecord(asRecord(asRecord(tab)?.tabRenderer)?.endpoint)?.browseEndpoint)?.browseId;
    if (typeof bid === "string" && isValidLyricsBrowseId(bid)) {
      lyricsBrowseId = bid;
      break;
    }
  }

  return { tracks: dedupeTracks(tracks).slice(0, 30), lyricsBrowseId };
}

export async function getLyrics(videoId: string): Promise<{ lyrics: string | null; source: string | null }> {
  const { lyricsBrowseId } = await getNextQueue(videoId);
  if (!lyricsBrowseId) return { lyrics: null, source: null };

  const data = await ytMusicPost("browse", { browseId: lyricsBrowseId });
  const contents = asArray(asRecord(asRecord(data.contents)?.sectionListRenderer)?.contents);

  for (const sec of contents) {
    const desc = asRecord(asRecord(sec)?.musicDescriptionShelfRenderer);
    if (desc) {
      const text = readRunsText(desc.description).trim();
      const footer = readRunsText(desc.footer).trim();
      if (text) return { lyrics: text, source: footer || "YouTube Music" };
    }
  }

  return { lyrics: null, source: null };
}

export async function resolveStream(videoId: string): Promise<ResolvedStream> {
  const cached = streamCache.get(videoId);
  if (cached && cached.expiresAt > Date.now() + 60_000) {
    return {
      mode: "audio",
      videoId,
      streamUrl: `/api/music/stream?v=${encodeURIComponent(videoId)}`,
      mimeType: cached.mimeType,
      durationSeconds: cached.durationSeconds,
      clientName: cached.clientName,
    };
  }

  const visitorData = await getVisitorData();
  let lastReason = "Stream fallback active";

  for (const client of PLAYBACK_CLIENTS) {
    try {
      const res = await fetch(`${YT_API}/player?prettyPrint=false`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-YouTube-Client-Name": client.clientId,
          "X-YouTube-Client-Version": client.clientVersion,
          "User-Agent": client.userAgent,
          ...(visitorData ? { "X-Goog-Visitor-Id": visitorData } : {}),
        },
        body: JSON.stringify({
          context: {
            client: {
              clientName: client.clientName,
              clientVersion: client.clientVersion,
              hl: "en",
              gl: "US",
              ...(visitorData ? { visitorData } : {}),
              ...client.extra,
            },
          },
          videoId,
          contentCheckOk: true,
          racyCheckOk: true,
        }),
        signal: AbortSignal.timeout(5000),
      });

      if (!res.ok) continue;
      const data = (await res.json()) as JsonRecord;
      const status = asRecord(data.playabilityStatus);
      if (status?.status && status.status !== "OK") {
        lastReason = String(status.reason ?? status.status);
        continue;
      }

      const streamingData = asRecord(data.streamingData);
      const formats = asArray(streamingData?.adaptiveFormats)
        .map((f) => asRecord(f))
        .filter((f): f is JsonRecord => Boolean(f));

      const audioFormats = formats
        .filter((f) => {
          const mime = String(f.mimeType ?? "");
          const url = String(f.url ?? "");
          return mime.startsWith("audio/") && url.startsWith("https://");
        })
        .sort((a, b) => Number(b.bitrate ?? 0) - Number(a.bitrate ?? 0));

      // Prefer MP4/AAC or WebM/Opus
      const preferred =
        audioFormats.find((f) => String(f.mimeType ?? "").includes("audio/mp4")) ?? audioFormats[0];

      if (preferred && typeof preferred.url === "string") {
        const parsed = new URL(preferred.url);
        if (!parsed.hostname.endsWith(".googlevideo.com")) continue;

        const mimeType = String(preferred.mimeType ?? "audio/mp4").split(";")[0];
        const durationSeconds = Math.round(
          Number(asRecord(data.videoDetails)?.lengthSeconds ?? Number(preferred.approxDurationMs ?? 0) / 1000) || 0,
        );

        streamCache.set(videoId, {
          url: preferred.url,
          mimeType,
          userAgent: client.userAgent,
          durationSeconds,
          clientName: client.clientName,
          expiresAt: Date.now() + 4 * 60 * 60_000,
        });

        // Cap cache size
        if (streamCache.size > 150) {
          const oldest = streamCache.keys().next().value;
          if (oldest) streamCache.delete(oldest);
        }

        return {
          mode: "audio",
          videoId,
          streamUrl: `/api/music/stream?v=${encodeURIComponent(videoId)}`,
          mimeType,
          durationSeconds,
          clientName: client.clientName,
        };
      }
    } catch {
      /* try next client */
    }
  }

  return { mode: "embed", videoId, reason: lastReason };
}

export async function getCachedStreamTarget(videoId: string) {
  let cached = streamCache.get(videoId);
  if (!cached || cached.expiresAt <= Date.now() + 10_000) {
    const resolved = await resolveStream(videoId);
    if (resolved.mode !== "audio") return null;
    cached = streamCache.get(videoId);
  }
  if (!cached) return null;
  const parsed = new URL(cached.url);
  if (parsed.protocol !== "https:" || !parsed.hostname.endsWith(".googlevideo.com")) {
    return null;
  }
  return cached;
}

export { formatDuration };
