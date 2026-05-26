import { useEffect, useRef, useState } from "react";
import { X, Play, Pause, Heart, Volume2, VolumeX, Maximize2, SkipBack, SkipForward, Copy, Share2 } from "lucide-react";
import { GradientCover } from "@/components/GradientCover";
import { mvStore, type MusicVideo } from "@/lib/chat-store";
import { toast } from "sonner";

interface Props {
  mv: MusicVideo;
  onClose: () => void;
}

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function MVPlayerModal({ mv, onClose }: Props) {
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const startedAt = useRef<number>(Date.now());
  const containerRef = useRef<HTMLDivElement>(null);

  // Lock body scroll
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // ESC to close, Space to toggle play
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === " " || e.code === "Space") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Playback ticker
  useEffect(() => {
    if (!playing) return;
    startedAt.current = Date.now() - progress * mv.durationSec * 1000;
    const id = setInterval(() => {
      const elapsed = (Date.now() - startedAt.current) / 1000;
      const p = Math.min(elapsed / mv.durationSec, 1);
      setProgress(p);
      if (p >= 1) {
        setPlaying(false);
        setProgress(0);
      }
    }, 80);
    return () => clearInterval(id);
  }, [playing, mv.durationSec]);

  const elapsed = progress * mv.durationSec;
  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setProgress(p);
    startedAt.current = Date.now() - p * mv.durationSec * 1000;
  };

  const enterFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center px-4 sm:px-8 py-6 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label={`Now playing: ${mv.title}`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-xl"
        onClick={onClose}
      />

      {/* Card */}
      <div
        ref={containerRef}
        className="relative z-10 w-full max-w-[1080px] rounded-2xl overflow-hidden bg-[#0a0a0a] text-white shadow-2xl ring-1 ring-white/10 animate-in zoom-in-95 slide-in-from-bottom-4 duration-300"
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-30 size-9 grid place-items-center rounded-full bg-black/50 hover:bg-black/70 backdrop-blur transition-colors"
          aria-label="Close"
        >
          <X className="size-4" />
        </button>

        {/* Video / cover area */}
        <div className="relative aspect-video bg-black overflow-hidden">
          <GradientCover
            seed={mv.id}
            aspectClass="aspect-video"
            radiusClass="rounded-none"
            className="absolute inset-0"
          />

          {/* Animated cinematic shimmer when playing */}
          {playing && (
            <div
              aria-hidden
              className="absolute inset-0 pointer-events-none opacity-50"
              style={{
                background:
                  "radial-gradient(circle at 30% 40%, var(--accent-orange-soft), transparent 50%), radial-gradient(circle at 70% 60%, var(--accent-orange-soft), transparent 55%)",
                animation: "mv-shimmer 4s ease-in-out infinite",
              }}
            />
          )}

          {/* Top gradient for title legibility */}
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/60 to-transparent pointer-events-none" />

          {/* Bottom gradient for controls */}
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none" />

          {/* Title overlay */}
          <div className="absolute top-4 left-5 right-16 z-20">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur text-[10px] uppercase tracking-[0.14em] font-semibold">
              <span className="size-1.5 rounded-full bg-[var(--accent-orange)] animate-pulse" />
              Now Playing
            </div>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-[-0.01em] truncate">
              {mv.title}
            </h2>
            <p className="text-xs sm:text-sm text-white/70 mt-0.5 truncate">
              {mv.style} · {mv.scene}
            </p>
          </div>

          {/* Center play/pause button */}
          <button
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause" : "Play"}
            className={`absolute inset-0 z-10 grid place-items-center transition-opacity duration-200 ${
              playing ? "opacity-0 hover:opacity-100" : "opacity-100"
            }`}
          >
            <div className="size-20 rounded-full bg-[var(--accent-orange)] grid place-items-center shadow-2xl ring-4 ring-white/20 hover:scale-105 transition-transform">
              {playing ? (
                <Pause className="size-7 fill-current" />
              ) : (
                <Play className="size-7 fill-current ml-1" />
              )}
            </div>
          </button>

          {/* Bottom controls */}
          <div className="absolute inset-x-0 bottom-0 z-20 px-5 pb-4 pt-2">
            {/* Progress bar */}
            <div
              onClick={seek}
              className="group/seek relative h-1.5 rounded-full bg-white/15 cursor-pointer mb-3"
            >
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-[var(--accent-orange)]"
                style={{ width: `${progress * 100}%` }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 size-3 rounded-full bg-white shadow opacity-0 group-hover/seek:opacity-100 transition-opacity"
                style={{ left: `calc(${progress * 100}% - 6px)` }}
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setProgress(0);
                  startedAt.current = Date.now();
                }}
                className="size-8 grid place-items-center rounded-full hover:bg-white/10 transition-colors"
                aria-label="Restart"
              >
                <SkipBack className="size-4" />
              </button>
              <button
                onClick={() => setPlaying((p) => !p)}
                className="size-9 grid place-items-center rounded-full bg-white text-black hover:scale-105 transition-transform"
                aria-label={playing ? "Pause" : "Play"}
              >
                {playing ? (
                  <Pause className="size-4 fill-current" />
                ) : (
                  <Play className="size-4 fill-current ml-0.5" />
                )}
              </button>
              <button
                onClick={() => {
                  setProgress(1);
                  setPlaying(false);
                }}
                className="size-8 grid place-items-center rounded-full hover:bg-white/10 transition-colors"
                aria-label="Skip"
              >
                <SkipForward className="size-4" />
              </button>

              <div className="text-xs tabular-nums text-white/80 ml-1">
                {formatTime(elapsed)}{" "}
                <span className="text-white/40">/ {formatTime(mv.durationSec)}</span>
              </div>

              <div className="flex-1" />

              {/* Volume */}
              <div className="flex items-center gap-1.5 group/vol">
                <button
                  onClick={() => setMuted((m) => !m)}
                  className="size-8 grid place-items-center rounded-full hover:bg-white/10 transition-colors"
                  aria-label={muted ? "Unmute" : "Mute"}
                >
                  {muted || volume === 0 ? (
                    <VolumeX className="size-4" />
                  ) : (
                    <Volume2 className="size-4" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={muted ? 0 : volume}
                  onChange={(e) => {
                    setVolume(parseFloat(e.target.value));
                    if (muted) setMuted(false);
                  }}
                  className="w-0 group-hover/vol:w-20 transition-all duration-200 accent-[var(--accent-orange)] cursor-pointer"
                  aria-label="Volume"
                />
              </div>

              <button
                onClick={enterFullscreen}
                className="size-8 grid place-items-center rounded-full hover:bg-white/10 transition-colors"
                aria-label="Fullscreen"
              >
                <Maximize2 className="size-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Footer: actions + prompt */}
        <div className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-3 border-t border-white/5 bg-[#0a0a0a]">
          <div className="flex-1 min-w-0">
            <div className="text-[10px] uppercase tracking-[0.14em] text-white/40 font-semibold mb-1">
              Prompt
            </div>
            <p className="text-sm text-white/80 line-clamp-2">{mv.prompt}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => mvStore.toggleLike(mv.id)}
              className="h-9 px-3 inline-flex items-center gap-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm transition-colors"
              aria-label={mv.liked ? "Unlike" : "Like"}
            >
              <Heart
                className={`size-4 ${
                  mv.liked
                    ? "fill-[var(--accent-orange)] text-[var(--accent-orange)]"
                    : ""
                }`}
                strokeWidth={1.75}
              />
              <span>{mv.liked ? "Liked" : "Like"}</span>
            </button>
            <button
              onClick={() => {
                navigator.clipboard.writeText(mv.prompt);
                toast.success("Prompt copied");
              }}
              className="h-9 px-3 inline-flex items-center gap-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm transition-colors"
            >
              <Copy className="size-4" /> Copy
            </button>
            <button
              onClick={() => {
                navigator.clipboard.writeText(
                  `${mv.title} — ${mv.style} · ${mv.scene}`
                );
                toast.success("Share link copied");
              }}
              className="h-9 px-3 inline-flex items-center gap-2 rounded-lg bg-[var(--accent-orange)] hover:opacity-90 text-sm font-medium text-white transition-opacity"
            >
              <Share2 className="size-4" /> Share
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
