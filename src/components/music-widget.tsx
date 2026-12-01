"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Disc3,
  FileText,
  ListMusic,
  Loader2,
  Music2,
  Pause,
  Play,
  RefreshCw,
  Repeat,
  Repeat1,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { site } from "@/data/site";
import type { MusicTrack, ResolvedStream, SearchFilter } from "@/lib/innertube";
import { OPEN_MUSIC } from "@/lib/events";

type Tab = "discover" | "player" | "queue";
type RepeatMode = "off" | "all" | "one";

interface YTPlayerInstance {
  loadVideoById: (videoId: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  setVolume: (vol: number) => void;
  mute: () => void;
  unMute: () => void;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    el: HTMLElement | string,
    opts: {
      height?: string | number;
      width?: string | number;
      videoId?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayerInstance }) => void;
        onStateChange?: (e: { data: number; target: YTPlayerInstance }) => void;
        onError?: (e: { data: number }) => void;
      };
    },
  ) => YTPlayerInstance;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

function fmtTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const s = Math.floor(sec);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, "0")}`;
}

function TrackThumb({ src, alt, className = "size-11 rounded-xl" }: { src?: string; alt: string; className?: string }) {
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    setBroken(false);
  }, [src]);

  if (!src || broken) {
    return (
      <div className={`grid shrink-0 place-items-center border border-line bg-soft text-muted ${className}`}>
        <Music2 size={21} strokeWidth={2.25} />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setBroken(true)}
      className={`shrink-0 border border-line/60 bg-soft object-cover ${className}`}
    />
  );
}

function EqBars() {
  return (
    <span className="inline-flex h-3.5 items-end gap-[2px]" aria-hidden="true">
      <span className="w-[2.5px] animate-pulse rounded-full bg-current" style={{ height: "60%" }} />
      <span className="w-[2.5px] animate-bounce rounded-full bg-current" style={{ height: "100%" }} />
      <span className="w-[2.5px] animate-pulse rounded-full bg-current" style={{ height: "45%" }} />
    </span>
  );
}

export function MusicWidget() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("discover");

  // Discovery & Search state
  const [homeTracks, setHomeTracks] = useState<MusicTrack[]>([]);
  const [searchTracks, setSearchTracks] = useState<MusicTrack[]>([]);
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [filter, setFilter] = useState<SearchFilter>("songs");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loadingFeed, setLoadingFeed] = useState(false);
  const [feedError, setFeedError] = useState<string | null>(null);

  // Playback & Queue state
  const [queue, setQueue] = useState<MusicTrack[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [engineMode, setEngineMode] = useState<"audio" | "embed">("embed");
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);
  const [seekPreview, setSeekPreview] = useState(0);
  const [volume, setVolume] = useState(85);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>("off");
  const [playError, setPlayError] = useState<string | null>(null);

  // Lyrics state
  const [showLyrics, setShowLyrics] = useState(false);
  const [lyrics, setLyrics] = useState<string | null>(null);
  const [lyricsSource, setLyricsSource] = useState<string | null>(null);
  const [loadingLyrics, setLoadingLyrics] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const ytReadyRef = useRef(false);
  const pendingEmbedIdRef = useRef<string | null>(null);
  const playSessionRef = useRef(0);
  const serverDirectAudioSupportedRef = useRef<boolean | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const currentTrack = currentIndex >= 0 && currentIndex < queue.length ? queue[currentIndex] : null;

  // Refs to avoid stale closures in YT callbacks
  const stateRef = useRef({
    queue,
    currentIndex,
    shuffle,
    repeatMode,
    engineMode,
    volume,
    muted,
    isSeeking,
  });
  stateRef.current = { queue, currentIndex, shuffle, repeatMode, engineMode, volume, muted, isSeeking };

  // Listen for Command Palette event
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_MUSIC, onOpen);
    return () => window.removeEventListener(OPEN_MUSIC, onOpen);
  }, []);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Load YouTube IFrame API lazily when player opens or playback starts
  const ensureYtPlayer = useCallback(
    (onEndedCallback: () => void) => {
      if (ytPlayerRef.current || typeof window === "undefined") return;

      const mountPlayer = () => {
        if (ytPlayerRef.current || !ytContainerRef.current || !window.YT?.Player) return;
        ytPlayerRef.current = new window.YT.Player(ytContainerRef.current, {
          height: 1,
          width: 1,
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            playsinline: 1,
            rel: 0,
          },
          events: {
            onReady: (e) => {
              ytReadyRef.current = true;
              e.target.setVolume(stateRef.current.muted ? 0 : stateRef.current.volume);
              if (pendingEmbedIdRef.current && stateRef.current.engineMode === "embed") {
                const vid = pendingEmbedIdRef.current;
                pendingEmbedIdRef.current = null;
                e.target.loadVideoById(vid);
                e.target.playVideo();
              }
            },
            onStateChange: (e) => {
              const PS = window.YT?.PlayerState;
              if (!PS || stateRef.current.engineMode !== "embed") return;
              if (e.data === PS.PLAYING) {
                setIsPlaying(true);
                setIsBuffering(false);
                setPlayError(null);
                const d = e.target.getDuration();
                if (Number.isFinite(d) && d > 0) setDuration(d);
              } else if (e.data === PS.PAUSED) {
                setIsPlaying(false);
                setIsBuffering(false);
              } else if (e.data === PS.BUFFERING) {
                setIsBuffering(true);
              } else if (e.data === PS.ENDED) {
                setIsPlaying(false);
                setIsBuffering(false);
                onEndedCallback();
              }
            },
            onError: () => {
              if (stateRef.current.engineMode !== "embed") return;
              setIsBuffering(false);
              setIsPlaying(false);
              setPlayError("Track unavailable for playback. Try another song.");
            },
          },
        });
      };

      if (window.YT?.Player) {
        mountPlayer();
        return;
      }

      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevReady?.();
        mountPlayer();
      };

      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.async = true;
        document.head.appendChild(script);
      }
    },
    [],
  );

  // Fetch home feed on first open
  const loadHome = useCallback(async () => {
    setLoadingFeed(true);
    setFeedError(null);
    try {
      const res = await fetch("/api/music/home");
      if (!res.ok) throw new Error("Failed to load music feed");
      const data = (await res.json()) as { tracks?: MusicTrack[] };
      setHomeTracks(data.tracks ?? []);
    } catch {
      setFeedError("Gagal memuat daftar musik. Coba muat ulang.");
    } finally {
      setLoadingFeed(false);
    }
  }, []);

  useEffect(() => {
    if (open && homeTracks.length === 0 && !loadingFeed && !feedError) {
      void loadHome();
    }
  }, [open, homeTracks.length, loadingFeed, feedError, loadHome]);

  // Search suggestions (300ms debounce, aligned with Metrolist docs/innertube.md)
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2 || trimmed === submittedQuery) {
      setSuggestions([]);
      return;
    }

    const ctrl = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/music/suggest?q=${encodeURIComponent(trimmed)}`, {
          signal: ctrl.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { suggestions?: string[] };
        setSuggestions(data.suggestions ?? []);
      } catch {
        /* aborted or ignored */
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
      ctrl.abort();
    };
  }, [query, submittedQuery]);

  const runSearch = useCallback(
    async (rawQuery: string, targetFilter: SearchFilter = filter) => {
      const q = rawQuery.trim();
      if (!q) {
        setSubmittedQuery("");
        setSearchTracks([]);
        return;
      }
      setSubmittedQuery(q);
      setShowSuggestions(false);
      setSuggestions([]);
      setLoadingFeed(true);
      setFeedError(null);
      try {
        const res = await fetch(`/api/music/search?q=${encodeURIComponent(q)}&filter=${targetFilter}`);
        if (!res.ok) throw new Error("Search failed");
        const data = (await res.json()) as { tracks?: MusicTrack[] };
        setSearchTracks(data.tracks ?? []);
      } catch {
        setFeedError("Pencarian gagal. Coba beberapa saat lagi.");
      } finally {
        setLoadingFeed(false);
      }
    },
    [filter],
  );

  // Start playback for a track
  const startPlayback = useCallback(
    async (track: MusicTrack, existingQueue?: MusicTrack[], targetIndex?: number) => {
      const session = ++playSessionRef.current;
      setPlayError(null);
      setIsBuffering(true);
      setIsPlaying(true);
      setCurrentTime(0);
      setDuration(track.durationSeconds || 0);
      setLyrics(null);
      setLyricsSource(null);

      // Update queue immediately
      if (existingQueue && typeof targetIndex === "number") {
        setQueue(existingQueue);
        setCurrentIndex(targetIndex);
      } else {
        setQueue([track]);
        setCurrentIndex(0);
      }

      // Sync Media Session
      if (typeof navigator !== "undefined" && "mediaSession" in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: track.title,
          artist: track.artist,
          album: track.album || "Wanspace Music",
          artwork: track.thumbnail ? [{ src: track.thumbnail, sizes: "544x544", type: "image/jpeg" }] : [],
        });
      }

      // If we already know server only supports embed mode, start YouTube IFrame synchronously
      if (serverDirectAudioSupportedRef.current === false) {
        setEngineMode("embed");
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.removeAttribute("src");
        }
        if (ytPlayerRef.current && ytReadyRef.current) {
          ytPlayerRef.current.loadVideoById(track.videoId);
          ytPlayerRef.current.setVolume(stateRef.current.muted ? 0 : stateRef.current.volume);
          ytPlayerRef.current.playVideo();
        } else {
          pendingEmbedIdRef.current = track.videoId;
        }
      } else {
        // Resolve stream via InnerTube server endpoint
        try {
          const res = await fetch(`/api/music/player?videoId=${encodeURIComponent(track.videoId)}`);
          if (session !== playSessionRef.current) return;
          const resolved = (await res.json()) as ResolvedStream;

          if (resolved.mode === "audio") {
            serverDirectAudioSupportedRef.current = true;
            setEngineMode("audio");
            if (ytPlayerRef.current && ytReadyRef.current) ytPlayerRef.current.pauseVideo();
            if (audioRef.current) {
              audioRef.current.src = resolved.streamUrl;
              audioRef.current.volume = stateRef.current.muted ? 0 : stateRef.current.volume / 100;
              await audioRef.current.play().catch(() => {
                setIsPlaying(false);
                setIsBuffering(false);
              });
            }
          } else {
            serverDirectAudioSupportedRef.current = false;
            setEngineMode("embed");
            if (audioRef.current) audioRef.current.pause();
            if (ytPlayerRef.current && ytReadyRef.current) {
              ytPlayerRef.current.loadVideoById(track.videoId);
              ytPlayerRef.current.setVolume(stateRef.current.muted ? 0 : stateRef.current.volume);
              ytPlayerRef.current.playVideo();
            } else {
              pendingEmbedIdRef.current = track.videoId;
            }
          }
        } catch {
          if (session !== playSessionRef.current) return;
          setEngineMode("embed");
          if (ytPlayerRef.current && ytReadyRef.current) {
            ytPlayerRef.current.loadVideoById(track.videoId);
            ytPlayerRef.current.playVideo();
          } else {
            pendingEmbedIdRef.current = track.videoId;
          }
        }
      }

      // If starting fresh from Discover (not stepping within an existing radio queue), populate Up Next Radio
      if (!existingQueue) {
        try {
          const nextRes = await fetch(`/api/music/next?videoId=${encodeURIComponent(track.videoId)}`);
          if (session !== playSessionRef.current || !nextRes.ok) return;
          const nextData = (await nextRes.json()) as { tracks?: MusicTrack[] };
          const related = (nextData.tracks ?? []).filter((t) => t.videoId !== track.videoId);
          if (related.length > 0) {
            setQueue([track, ...related]);
            setCurrentIndex(0);
          }
        } catch {
          /* ignore queue prefetch failure */
        }
      }
    },
    [],
  );

  const playNext = useCallback(() => {
    const { queue: q, currentIndex: idx, shuffle: isShuf, repeatMode: rep } = stateRef.current;
    if (q.length === 0) return;

    if (rep === "one" && idx >= 0) {
      void startPlayback(q[idx], q, idx);
      return;
    }

    if (isShuf && q.length > 1) {
      let nextIdx = Math.floor(Math.random() * q.length);
      if (nextIdx === idx) nextIdx = (idx + 1) % q.length;
      void startPlayback(q[nextIdx], q, nextIdx);
      return;
    }

    const nextIdx = idx + 1;
    if (nextIdx < q.length) {
      void startPlayback(q[nextIdx], q, nextIdx);
    } else if (rep === "all") {
      void startPlayback(q[0], q, 0);
    } else {
      setIsPlaying(false);
    }
  }, [startPlayback]);

  const playPrev = useCallback(() => {
    const { queue: q, currentIndex: idx, repeatMode: rep } = stateRef.current;
    if (q.length === 0) return;

    // If > 3 seconds into song, restart current song
    if (currentTime > 3) {
      if (stateRef.current.engineMode === "audio" && audioRef.current) {
        audioRef.current.currentTime = 0;
      } else if (ytPlayerRef.current && ytReadyRef.current) {
        ytPlayerRef.current.seekTo(0, true);
      }
      setCurrentTime(0);
      return;
    }

    const prevIdx = idx - 1;
    if (prevIdx >= 0) {
      void startPlayback(q[prevIdx], q, prevIdx);
    } else if (rep === "all") {
      void startPlayback(q[q.length - 1], q, q.length - 1);
    } else {
      void startPlayback(q[0], q, 0);
    }
  }, [currentTime, startPlayback]);

  // Initialize YT player once widget mounts
  useEffect(() => {
    ensureYtPlayer(playNext);
  }, [ensureYtPlayer, playNext]);

  const togglePlay = useCallback(() => {
    if (!currentTrack) {
      const first = (submittedQuery ? searchTracks : homeTracks)[0];
      if (first) {
        void startPlayback(first);
        setTab("player");
      }
      return;
    }

    if (engineMode === "audio" && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        void audioRef.current.play();
        setIsPlaying(true);
      }
      return;
    }

    if (ytPlayerRef.current && ytReadyRef.current) {
      if (isPlaying) {
        ytPlayerRef.current.pauseVideo();
        setIsPlaying(false);
      } else {
        ytPlayerRef.current.playVideo();
        setIsPlaying(true);
      }
    }
  }, [currentTrack, engineMode, homeTracks, isPlaying, searchTracks, startPlayback, submittedQuery]);

  // Sync MediaSession action handlers
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    navigator.mediaSession.setActionHandler("play", togglePlay);
    navigator.mediaSession.setActionHandler("pause", togglePlay);
    navigator.mediaSession.setActionHandler("nexttrack", playNext);
    navigator.mediaSession.setActionHandler("previoustrack", playPrev);
  }, [playNext, playPrev, togglePlay]);

  // Poll YouTube IFrame progress while playing in embed mode
  useEffect(() => {
    if (engineMode !== "embed" || !isPlaying) return;
    const id = window.setInterval(() => {
      if (!ytPlayerRef.current || !ytReadyRef.current || stateRef.current.isSeeking) return;
      const t = ytPlayerRef.current.getCurrentTime?.();
      const d = ytPlayerRef.current.getDuration?.();
      if (Number.isFinite(t) && t >= 0) setCurrentTime(t);
      if (Number.isFinite(d) && d > 0) setDuration(d);
    }, 400);
    return () => window.clearInterval(id);
  }, [engineMode, isPlaying]);

  // Apply volume & mute changes
  useEffect(() => {
    const effectiveVol = muted ? 0 : volume;
    if (audioRef.current) {
      audioRef.current.volume = effectiveVol / 100;
      audioRef.current.muted = muted;
    }
    if (ytPlayerRef.current && ytReadyRef.current) {
      if (muted) ytPlayerRef.current.mute();
      else {
        ytPlayerRef.current.unMute();
        ytPlayerRef.current.setVolume(effectiveVol);
      }
    }
  }, [volume, muted]);

  // Fetch lyrics when Lyrics view is opened for current track
  const loadLyrics = useCallback(async (videoId: string) => {
    setLoadingLyrics(true);
    try {
      const res = await fetch(`/api/music/lyrics?videoId=${encodeURIComponent(videoId)}`);
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { lyrics?: string | null; source?: string | null };
      setLyrics(data.lyrics ?? null);
      setLyricsSource(data.source ?? null);
    } catch {
      setLyrics(null);
      setLyricsSource(null);
    } finally {
      setLoadingLyrics(false);
    }
  }, []);

  useEffect(() => {
    if (showLyrics && currentTrack && lyrics === null && !loadingLyrics) {
      void loadLyrics(currentTrack.videoId);
    }
  }, [showLyrics, currentTrack, lyrics, loadingLyrics, loadLyrics]);

  const handleSeekCommit = (val: number) => {
    setIsSeeking(false);
    setCurrentTime(val);
    if (engineMode === "audio" && audioRef.current) {
      audioRef.current.currentTime = val;
    } else if (ytPlayerRef.current && ytReadyRef.current) {
      ytPlayerRef.current.seekTo(val, true);
    }
  };

  const removeFromQueue = (idxToRemove: number) => {
    if (idxToRemove === currentIndex) return;
    setQueue((prev) => prev.filter((_, i) => i !== idxToRemove));
    if (idxToRemove < currentIndex) {
      setCurrentIndex((i) => Math.max(0, i - 1));
    }
  };

  const displayedList = submittedQuery ? searchTracks : homeTracks;
  const effectiveDuration = duration || currentTrack?.durationSeconds || 0;
  const displayTime = isSeeking ? seekPreview : currentTime;
  const progressPct = effectiveDuration > 0 ? Math.min(100, (displayTime / effectiveDuration) * 100) : 0;

  return (
    <>
      {/* Hidden Dual Playback Engines */}
      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(e) => {
          if (!isSeeking && engineMode === "audio") setCurrentTime(e.currentTarget.currentTime);
        }}
        onLoadedMetadata={(e) => {
          if (engineMode === "audio" && Number.isFinite(e.currentTarget.duration)) {
            setDuration(e.currentTarget.duration);
          }
        }}
        onPlaying={() => {
          if (engineMode === "audio") {
            setIsPlaying(true);
            setIsBuffering(false);
          }
        }}
        onWaiting={() => {
          if (engineMode === "audio") setIsBuffering(true);
        }}
        onEnded={() => {
          if (engineMode === "audio") playNext();
        }}
        onError={() => {
          if (engineMode === "audio") {
            setIsBuffering(false);
            setIsPlaying(false);
          }
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 left-0 -z-10 size-px overflow-hidden opacity-[0.01]"
      >
        <div ref={ytContainerRef} />
      </div>

      {/* Expandable Metrolist-Inspired Music Drawer */}
      <AnimatePresence>
        {open && (
          <motion.section
            aria-label="Wanspace Music Player"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-24 right-4 z-[70] flex h-[min(38rem,calc(100dvh-7.5rem))] w-[calc(100vw-2rem)] max-w-[24.5rem] origin-bottom-right flex-col overflow-hidden rounded-3xl border border-line bg-card shadow-float sm:right-6"
          >
            {/* Header */}
            <header className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-4 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-brand-fg">
                  <Disc3 size={19} strokeWidth={2.25} className={isPlaying ? "animate-spin" : ""} style={{ animationDuration: "5s" }} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold leading-tight">Wanspace Music</p>
                  <p className="truncate text-[10px] font-medium text-muted">InnerTube Audio</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup pemutar musik"
                className="grid size-8 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-soft hover:text-foreground"
              >
                <X size={16} />
              </button>
            </header>

            {/* Segmented Navigation Tabs */}
            <div className="shrink-0 border-b border-line px-3 py-2">
              <div role="tablist" aria-label="Menu musik" className="grid grid-cols-3 gap-1 rounded-xl bg-soft p-1">
                {(
                  [
                    { id: "discover", label: "Discover" },
                    { id: "player", label: "Player" },
                    { id: "queue", label: `Queue (${queue.length})` },
                  ] as const
                ).map((t) => {
                  const active = tab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTab(t.id)}
                      className={`whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-medium transition-colors ${
                        active ? "bg-card text-foreground shadow-soft" : "text-muted hover:text-foreground"
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tab 1: Discover & Search */}
            {tab === "discover" && (
              <div className="flex min-h-0 flex-1 flex-col">
                <div className="relative shrink-0 space-y-2 border-b border-line px-3.5 py-3">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void runSearch(query, filter);
                    }}
                    className="flex items-center gap-2"
                  >
                    <div className="relative min-w-0 flex-1">
                      <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                      <input
                        ref={searchInputRef}
                        value={query}
                        onFocus={() => setShowSuggestions(true)}
                        onChange={(e) => {
                          setQuery(e.target.value);
                          setShowSuggestions(true);
                        }}
                        placeholder="Search songs, artists, albums..."
                        aria-label="Cari lagu atau artis"
                        className="h-9 w-full rounded-xl border border-line bg-soft/70 pl-8 pr-8 text-xs outline-none transition-colors placeholder:text-muted/70 focus:border-foreground focus:bg-card"
                      />
                      {query && (
                        <button
                          type="button"
                          onClick={() => {
                            setQuery("");
                            setSubmittedQuery("");
                            setSearchTracks([]);
                            setSuggestions([]);
                            searchInputRef.current?.focus();
                          }}
                          aria-label="Hapus pencarian"
                          className="absolute right-2 top-1/2 grid size-5 -translate-y-1/2 place-items-center rounded-full text-muted hover:text-foreground"
                        >
                          <X size={12} />
                        </button>
                      )}
                    </div>
                    <button
                      type="submit"
                      className="h-9 shrink-0 whitespace-nowrap rounded-xl bg-brand px-3.5 text-xs font-medium text-brand-fg transition-opacity hover:opacity-90"
                    >
                      Search
                    </button>
                  </form>

                  {/* Filter Tabs + Quick Artists */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      {(
                        [
                          { id: "songs", label: "Songs" },
                          { id: "videos", label: "Videos" },
                          { id: "all", label: "All" },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => {
                            setFilter(f.id);
                            if (submittedQuery) void runSearch(submittedQuery, f.id);
                          }}
                          className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                            filter === f.id
                              ? "bg-brand text-brand-fg"
                              : "bg-soft text-muted hover:text-foreground"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    {!submittedQuery && (
                      <button
                        type="button"
                        onClick={() => void loadHome()}
                        aria-label="Muat ulang daftar musik"
                        className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-medium text-muted hover:text-foreground"
                      >
                        <RefreshCw size={11} className={loadingFeed ? "animate-spin" : ""} /> Refresh
                      </button>
                    )}
                  </div>

                  {/* Live Autocomplete Suggestions */}
                  {showSuggestions && suggestions.length > 0 && (
                    <ul className="absolute inset-x-3.5 top-[3.1rem] z-20 max-h-48 overflow-y-auto rounded-2xl border border-line bg-card p-1.5 shadow-float">
                      {suggestions.map((s) => (
                        <li key={s}>
                          <button
                            type="button"
                            onClick={() => {
                              setQuery(s);
                              void runSearch(s, filter);
                            }}
                            className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs text-foreground transition-colors hover:bg-soft"
                          >
                            <Search size={12} className="shrink-0 text-muted" />
                            <span className="truncate">{s}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Preset Chips when Idle */}
                {!submittedQuery && (
                  <div className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-line px-3.5 py-2 [scrollbar-width:none]">
                    {site.musicPresets.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          setQuery(preset);
                          void runSearch(preset, filter);
                        }}
                        className="shrink-0 whitespace-nowrap rounded-lg border border-line bg-soft/60 px-2.5 py-1 text-[11px] font-medium text-muted transition-colors hover:border-foreground/40 hover:text-foreground"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                )}

                {/* Track List */}
                <div
                  data-lenis-prevent
                  onClick={() => setShowSuggestions(false)}
                  className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2.5"
                >
                  {loadingFeed && (
                    <div className="space-y-2 p-1">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <div key={i} className="flex items-center gap-3 rounded-xl p-2">
                          <div className="size-11 shrink-0 animate-pulse rounded-xl bg-soft" />
                          <div className="min-w-0 flex-1 space-y-2">
                            <div className="h-3 w-3/4 animate-pulse rounded bg-soft" />
                            <div className="h-2.5 w-1/2 animate-pulse rounded bg-soft" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {!loadingFeed && feedError && (
                    <div className="flex flex-col items-center justify-center gap-3 px-4 py-12 text-center">
                      <p className="text-xs text-muted">{feedError}</p>
                      <button
                        type="button"
                        onClick={() => (submittedQuery ? void runSearch(submittedQuery, filter) : void loadHome())}
                        className="rounded-xl border border-line px-4 py-2 text-xs font-medium hover:bg-soft"
                      >
                        Retry
                      </button>
                    </div>
                  )}

                  {!loadingFeed && !feedError && displayedList.length === 0 && (
                    <div className="px-4 py-12 text-center text-xs text-muted">
                      {submittedQuery ? `Tidak ada hasil untuk "${submittedQuery}".` : "Belum ada daftar lagu."}
                    </div>
                  )}

                  {!loadingFeed && !feedError && displayedList.length > 0 && (
                    <ul className="space-y-1">
                      {displayedList.map((track) => {
                        const active = currentTrack?.videoId === track.videoId;
                        return (
                          <li key={track.videoId}>
                            <button
                              type="button"
                              onClick={() => {
                                void startPlayback(track);
                                setTab("player");
                              }}
                              className={`flex w-full items-center gap-3 rounded-2xl p-2 text-left transition-colors ${
                                active ? "bg-soft" : "hover:bg-soft/70"
                              }`}
                            >
                              <TrackThumb src={track.thumbnail} alt={track.title} />
                              <div className="min-w-0 flex-1">
                                <p className={`truncate text-xs font-semibold ${active ? "text-foreground" : ""}`}>
                                  {track.title}
                                </p>
                                <p className="mt-0.5 truncate text-[11px] text-muted">
                                  {track.artist}
                                  {track.duration ? ` · ${track.duration}` : ""}
                                </p>
                              </div>
                              <span className="grid size-8 shrink-0 place-items-center rounded-full text-muted">
                                {active && isPlaying ? <EqBars /> : <Play size={14} />}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {/* Tab 2: Now Playing */}
            {tab === "player" && (
              <div className="flex min-h-0 flex-1 flex-col justify-between p-4">
                {!currentTrack ? (
                  <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
                    <span className="grid size-14 place-items-center rounded-2xl border border-line bg-soft text-muted">
                      <Music2 size={28} strokeWidth={2.3} />
                    </span>
                    <p className="text-sm font-semibold">No track playing</p>
                    <p className="max-w-[16rem] text-xs leading-relaxed text-muted">
                      Pilih lagu dari tab Discover atau mulai putar pilihan cepat.
                    </p>
                    <button
                      type="button"
                      onClick={() => setTab("discover")}
                      className="mt-1 rounded-xl bg-brand px-4 py-2 text-xs font-medium text-brand-fg"
                    >
                      Browse Music
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Artwork OR Lyrics View */}
                    <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
                      {showLyrics ? (
                        <div
                          data-lenis-prevent
                          className="h-full w-full overflow-y-auto overscroll-contain rounded-2xl border border-line bg-soft/50 p-4"
                        >
                          <div className="mb-2 flex items-center justify-between">
                            <span className="label">Lyrics</span>
                            {lyricsSource && <span className="text-[10px] text-muted">{lyricsSource}</span>}
                          </div>
                          {loadingLyrics ? (
                            <div className="flex h-32 items-center justify-center text-muted">
                              <Loader2 size={18} className="animate-spin" />
                            </div>
                          ) : lyrics ? (
                            <p className="whitespace-pre-wrap text-xs leading-relaxed text-foreground/90">{lyrics}</p>
                          ) : (
                            <p className="py-10 text-center text-xs text-muted">
                              Lirik tidak tersedia untuk lagu ini.
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="flex w-full flex-col items-center text-center">
                          <div
                            className={`transition-transform duration-300 ${
                              isPlaying ? "scale-100" : "scale-[0.94] opacity-90"
                            }`}
                          >
                            <TrackThumb
                              src={currentTrack.thumbnail}
                              alt={currentTrack.title}
                              className="size-40 rounded-2xl shadow-float sm:size-44"
                            />
                          </div>
                          <h3 className="mt-4 line-clamp-1 w-full px-2 text-base font-semibold tracking-tight">
                            {currentTrack.title}
                          </h3>
                          <p className="mt-1 line-clamp-1 w-full px-2 text-xs text-muted">
                            {currentTrack.artist}
                            {currentTrack.album ? ` · ${currentTrack.album}` : ""}
                          </p>
                          {playError && <p className="mt-1.5 text-[11px] text-red-500">{playError}</p>}
                        </div>
                      )}
                    </div>

                    {/* Seek Slider + Transport Controls */}
                    <div className="mt-3 shrink-0 space-y-3">
                      <div>
                        <input
                          type="range"
                          min={0}
                          max={Math.max(1, effectiveDuration)}
                          step={1}
                          value={Math.min(displayTime, Math.max(1, effectiveDuration))}
                          aria-label="Posisi lagu"
                          onChange={(e) => {
                            setIsSeeking(true);
                            setSeekPreview(Number(e.target.value));
                          }}
                          onMouseUp={(e) => handleSeekCommit(Number(e.currentTarget.value))}
                          onTouchEnd={(e) => handleSeekCommit(Number(e.currentTarget.value))}
                          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line accent-foreground"
                          style={{
                            background: `linear-gradient(to right, rgb(var(--fg)) ${progressPct}%, rgb(var(--line)) ${progressPct}%)`,
                          }}
                        />
                        <div className="mt-1.5 flex justify-between font-mono text-[10px] tabular-nums text-muted">
                          <span>{fmtTime(displayTime)}</span>
                          <span>{fmtTime(effectiveDuration)}</span>
                        </div>
                      </div>

                      {/* Play / Pause / Next / Prev / Shuffle / Repeat */}
                      <div className="flex items-center justify-between px-1">
                        <button
                          type="button"
                          onClick={() => setShuffle((s) => !s)}
                          aria-label="Acak antrean"
                          aria-pressed={shuffle}
                          className={`grid size-9 place-items-center rounded-full transition-colors ${
                            shuffle ? "bg-soft text-foreground" : "text-muted hover:text-foreground"
                          }`}
                        >
                          <Shuffle size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={playPrev}
                          aria-label="Lagu sebelumnya"
                          className="grid size-10 place-items-center rounded-full text-foreground transition-colors hover:bg-soft"
                        >
                          <SkipBack size={20} />
                        </button>

                        <button
                          type="button"
                          onClick={togglePlay}
                          aria-label={isPlaying ? "Jeda" : "Putar"}
                          className="grid size-12 place-items-center rounded-full bg-brand text-brand-fg shadow-soft transition-transform active:scale-95"
                        >
                          {isBuffering ? (
                            <Loader2 size={20} className="animate-spin" />
                          ) : isPlaying ? (
                            <Pause size={20} />
                          ) : (
                            <Play size={20} className="translate-x-0.5" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={playNext}
                          aria-label="Lagu berikutnya"
                          className="grid size-10 place-items-center rounded-full text-foreground transition-colors hover:bg-soft"
                        >
                          <SkipForward size={20} />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setRepeatMode((m) => (m === "off" ? "all" : m === "all" ? "one" : "off"))
                          }
                          aria-label={`Mode ulang: ${repeatMode}`}
                          aria-pressed={repeatMode !== "off"}
                          className={`grid size-9 place-items-center rounded-full transition-colors ${
                            repeatMode !== "off" ? "bg-soft text-foreground" : "text-muted hover:text-foreground"
                          }`}
                        >
                          {repeatMode === "one" ? <Repeat1 size={16} /> : <Repeat size={16} />}
                        </button>
                      </div>

                      {/* Volume + Lyrics + Queue Footer */}
                      <div className="flex items-center justify-between gap-3 border-t border-line pt-2.5">
                        <div className="flex min-w-0 flex-1 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setMuted((m) => !m)}
                            aria-label={muted ? "Bunyikan" : "Bisukan"}
                            className="grid size-7 shrink-0 place-items-center rounded-lg text-muted hover:text-foreground"
                          >
                            {muted || volume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}
                          </button>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={muted ? 0 : volume}
                            aria-label="Volume"
                            onChange={(e) => {
                              setMuted(false);
                              setVolume(Number(e.target.value));
                            }}
                            className="h-1 w-24 cursor-pointer appearance-none rounded-full bg-line accent-foreground"
                          />
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setShowLyrics((v) => !v)}
                            aria-pressed={showLyrics}
                            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                              showLyrics ? "bg-brand text-brand-fg" : "bg-soft text-muted hover:text-foreground"
                            }`}
                          >
                            <FileText size={12} /> Lyrics
                          </button>
                          <button
                            type="button"
                            onClick={() => setTab("queue")}
                            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-soft px-2.5 py-1.5 text-[11px] font-medium text-muted hover:text-foreground"
                          >
                            <ListMusic size={12} /> {queue.length}
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Tab 3: Queue */}
            {tab === "queue" && (
              <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2.5">
                {queue.length === 0 ? (
                  <div className="px-4 py-12 text-center text-xs text-muted">
                    Antrean masih kosong. Putar lagu dari tab Discover untuk memuat Radio otomatis.
                  </div>
                ) : (
                  <ul className="space-y-1">
                    {queue.map((item, idx) => {
                      const active = idx === currentIndex;
                      return (
                        <li
                          key={`${item.videoId}-${idx}`}
                          className={`flex items-center gap-2.5 rounded-2xl p-2 transition-colors ${
                            active ? "bg-soft" : "hover:bg-soft/60"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => void startPlayback(item, queue, idx)}
                            className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                          >
                            <span className="w-5 shrink-0 text-center font-mono text-[11px] tabular-nums text-muted">
                              {active && isPlaying ? <EqBars /> : idx + 1}
                            </span>
                            <TrackThumb src={item.thumbnail} alt={item.title} className="size-10 rounded-xl" />
                            <div className="min-w-0 flex-1">
                              <p className={`truncate text-xs font-semibold ${active ? "text-foreground" : ""}`}>
                                {item.title}
                              </p>
                              <p className="truncate text-[11px] text-muted">
                                {item.artist}
                                {item.duration ? ` · ${item.duration}` : ""}
                              </p>
                            </div>
                          </button>
                          {!active && (
                            <button
                              type="button"
                              onClick={() => removeFromQueue(idx)}
                              aria-label={`Hapus ${item.title} dari antrean`}
                              className="grid size-7 shrink-0 place-items-center rounded-full text-muted hover:bg-card hover:text-foreground"
                            >
                              <X size={13} />
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}

            {/* Persistent Mini-Player Footer on Discover/Queue Tabs */}
            {tab !== "player" && currentTrack && (
              <div className="flex shrink-0 items-center gap-2.5 border-t border-line bg-soft/70 px-3 py-2.5">
                <button
                  type="button"
                  onClick={() => setTab("player")}
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                >
                  <TrackThumb src={currentTrack.thumbnail} alt={currentTrack.title} className="size-9 rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold">{currentTrack.title}</p>
                    <p className="truncate text-[10px] text-muted">{currentTrack.artist}</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? "Jeda" : "Putar"}
                  className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-brand-fg"
                >
                  {isPlaying ? <Pause size={14} /> : <Play size={14} className="translate-x-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={playNext}
                  aria-label="Lagu berikutnya"
                  className="grid size-8 shrink-0 place-items-center rounded-full text-foreground hover:bg-card"
                >
                  <SkipForward size={15} />
                </button>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Bottom-Right Trigger / Compact Now-Playing Pill */}
      {currentTrack && !open ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed bottom-5 right-4 z-[70] flex h-14 max-w-[min(17rem,calc(100vw-5.75rem))] items-center gap-2 rounded-full border border-line bg-card/95 pl-2 pr-2 shadow-float backdrop-blur-xl sm:right-6"
        >
          <button
            type="button"
            onClick={() => {
              setOpen(true);
              setTab("player");
            }}
            aria-label={`Buka pemutar: ${currentTrack.title}`}
            className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
          >
            <TrackThumb src={currentTrack.thumbnail} alt={currentTrack.title} className="size-10 rounded-full" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold leading-tight">{currentTrack.title}</p>
              <p className="truncate text-[10px] text-muted">{currentTrack.artist}</p>
            </div>
          </button>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? "Jeda musik" : "Putar musik"}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-brand text-brand-fg"
          >
            {isPlaying ? <Pause size={15} /> : <Play size={15} className="translate-x-0.5" />}
          </button>
        </motion.div>
      ) : (
        <motion.button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Tutup pemutar musik" : "Buka pemutar musik"}
          aria-expanded={open}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.8, type: "spring", stiffness: 300, damping: 20 }}
          className="fixed bottom-5 right-4 z-[70] grid size-14 place-items-center rounded-full bg-brand text-brand-fg shadow-float sm:right-6"
        >
          {open ? <X size={24} strokeWidth={2.35} /> : <Music2 size={27} strokeWidth={2.4} />}
        </motion.button>
      )}
    </>
  );
}
