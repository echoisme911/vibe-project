// Full-width bottom player bar — Spotify/Suno-style with waveform scrubber.
import {
  Pause,
  Play,
  Heart,
  ThumbsDown,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  ListMusic,
  Volume2,
  X,
  MoreHorizontal,
} from "lucide-react";
import { useMemo, useState } from "react";
import { player, usePlayer } from "@/lib/player-store";
import { tracksStore } from "@/lib/chat-store";

function fmt(s: number) {
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

// Deterministic pseudo-random waveform bars from a seed string.
function useBars(seed: string, count = 96) {
  return useMemo(() => {
    let h = 0;
    for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
    const arr: number[] = [];
    for (let i = 0; i < count; i++) {
      h = (h * 1664525 + 1013904223) >>> 0;
      const r = (h & 0xffff) / 0xffff;
      // shape: gentle envelope so center bars are taller
      const t = i / (count - 1);
      const env = 0.55 + 0.45 * Math.sin(Math.PI * t);
      arr.push(0.25 + r * 0.75 * env);
    }
    return arr;
  }, [seed, count]);
}

export function MiniPlayer() {
  const { track, playing, progress } = usePlayer();
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const bars = useBars(track?.id ?? "x", 64);

  if (!track) return null;

  const elapsed = progress * track.durationSec;

  const onSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    player.seek(p);
  };

  return (
    <div
      className="fixed bottom-0 right-0 left-0 md:left-[var(--sidebar-width,220px)] z-50 border-t border-border bg-card transition-[left] duration-200"
      role="region"
      aria-label="Now playing"
    >

      <div className="h-16 px-4 flex items-center gap-4">
        {/* Left: cover + title + reactions */}
        <div className="flex items-center gap-3 min-w-0 w-[280px] shrink-0">
          <div className="size-11 shrink-0 rounded-md bg-[var(--accent-orange)] grid place-items-center font-display text-[14px] font-semibold uppercase text-white overflow-hidden">
            {(track.title.trim().charAt(0) || "♪").toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-medium truncate text-foreground">
              {track.title}
            </div>
            <div className="text-[11px] text-muted-foreground truncate">
              {track.genre ?? "Generated track"}
            </div>
          </div>
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              onClick={() => tracksStore.toggleLike(track.id)}
              aria-label={track.liked ? "Unlike" : "Like"}
              className="size-8 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] transition-colors"
            >
              <Heart
                className={`size-4 ${
                  track.liked
                    ? "fill-[var(--accent-orange)] text-[var(--accent-orange)]"
                    : "text-muted-foreground"
                }`}
                strokeWidth={1.75}
              />
            </button>
            <button
              aria-label="Dislike"
              className="size-8 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] text-muted-foreground hover:text-foreground transition-colors"
            >
              <ThumbsDown className="size-4" strokeWidth={1.75} />
            </button>
            <button
              aria-label="More"
              className="size-8 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] text-muted-foreground hover:text-foreground transition-colors"
            >
              <MoreHorizontal className="size-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Center: transport + waveform scrubber */}
        <div className="flex-1 min-w-0 flex items-center gap-3">
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() =>
                player.seek(Math.max(0, progress - 10 / track.durationSec))
              }
              aria-label="Previous"
              className="size-9 grid place-items-center rounded-md text-muted-foreground hover:text-foreground hover:bg-[var(--chip-bg)] transition-colors"
            >
              <SkipBack className="size-4" strokeWidth={1.75} />
            </button>
            <button
              onClick={() => player.toggle(track)}
              aria-label={playing ? "Pause" : "Play"}
              className="size-10 grid place-items-center rounded-full bg-foreground text-background hover:opacity-90 transition-opacity"
            >
              {playing ? (
                <Pause className="size-4 fill-current" />
              ) : (
                <Play className="size-4 fill-current ml-0.5" strokeWidth={0} />
              )}
            </button>
            <button
              onClick={() =>
                player.seek(Math.min(1, progress + 10 / track.durationSec))
              }
              aria-label="Next"
              className="size-9 grid place-items-center rounded-md text-muted-foreground hover:text-foreground hover:bg-[var(--chip-bg)] transition-colors"
            >
              <SkipForward className="size-4" strokeWidth={1.75} />
            </button>
          </div>

          <div className="text-[11px] tabular-nums text-muted-foreground shrink-0 w-9 text-right">
            {fmt(elapsed)}
          </div>

          {/* Waveform scrubber */}
          <div
            className="flex-1 min-w-0 h-9 flex items-center gap-[3px] cursor-pointer"
            onClick={onSeek}
            role="slider"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            aria-label="Seek"
          >
            {bars.map((v, i) => {
              const filled = i / bars.length <= progress;
              return (
                <div
                  key={i}
                  className="flex-1 rounded-[1px] transition-colors duration-150"
                  style={{
                    height: `${Math.max(8, v * 28)}px`,
                    background: filled
                      ? "var(--accent-orange)"
                      : "color-mix(in oklab, var(--foreground) 14%, transparent)",
                  }}
                />
              );
            })}
          </div>

          <div className="text-[11px] tabular-nums text-muted-foreground shrink-0 w-9">
            {fmt(track.durationSec)}
          </div>
        </div>

        {/* Right: utilities */}
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            onClick={() => setShuffle((v) => !v)}
            aria-label="Shuffle"
            aria-pressed={shuffle}
            className={`size-8 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] transition-colors ${
              shuffle
                ? "text-[var(--accent-orange)]"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Shuffle className="size-4" strokeWidth={1.75} />
          </button>
          <button
            onClick={() => setRepeat((v) => !v)}
            aria-label="Repeat"
            aria-pressed={repeat}
            className={`size-8 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] transition-colors ${
              repeat
                ? "text-[var(--accent-orange)]"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Repeat className="size-4" strokeWidth={1.75} />
          </button>
          <button
            aria-label="Queue"
            className="size-8 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] text-muted-foreground hover:text-foreground transition-colors"
          >
            <ListMusic className="size-4" strokeWidth={1.75} />
          </button>
          <button
            aria-label="Volume"
            className="size-8 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] text-muted-foreground hover:text-foreground transition-colors"
          >
            <Volume2 className="size-4" strokeWidth={1.75} />
          </button>
          <button
            onClick={() => player.stop()}
            aria-label="Close player"
            title="Close player"
            className="size-8 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="size-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  );
}
