// Reusable music track player card — Minimalist Monochrome edition.
// Cover is typographic (giant first letter on black) — no chromatic gradients.

import { useState } from "react";
import { Copy, Heart, Music2, Pause, Play, Trash2, ThumbsDown, MoreHorizontal } from "lucide-react";
import { tracksStore, type MusicTrack } from "@/lib/chat-store";
import { player, usePlayer } from "@/lib/player-store";
import { GradientCover } from "@/components/GradientCover";
import { confirmAction } from "@/lib/confirm";
import { toast } from "sonner";

interface TrackCardProps {
  track: MusicTrack;
  showDelete?: boolean;
  compact?: boolean;
}

export function TrackCard({ track, showDelete = false, compact = false }: TrackCardProps) {
  const { track: current, playing: globalPlaying, progress: globalProgress } = usePlayer();
  const isCurrent = current?.id === track.id;
  const playing = isCurrent && globalPlaying;
  const progress = isCurrent ? globalProgress : 0;
  const [copied, setCopied] = useState(false);

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  if (compact) {
    return (
      <div className="group flex items-center gap-4 px-4 py-3 hover:bg-[var(--surface-1)] transition-colors duration-150">
        {/* Square thumbnail with hover play */}
        <div className="relative shrink-0 size-11 overflow-hidden">
          <GradientCover seed={track.id} radiusClass="rounded-lg" className="size-11" />
          <button
            onClick={() => player.toggle(track)}
            aria-label={playing ? "Pause" : "Play"}
            className="absolute inset-0 grid place-items-center bg-black/0 hover:bg-black/40 text-white transition-colors opacity-0 group-hover:opacity-100 rounded-lg"
          >
            {playing ? <Pause className="size-3.5 fill-current" /> : <Play className="size-3.5 fill-current ml-0.5" />}
          </button>
          {playing && (
            <span className="absolute bottom-0.5 right-0.5 flex items-end gap-[1.5px] h-2.5 z-10">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-[2px] bg-[var(--accent-orange)]"
                  style={{
                    height: "100%",
                    animation: `eqbar 0.9s ease-in-out ${i * 0.15}s infinite`,
                  }}
                />
              ))}
            </span>
          )}
        </div>

        {/* Title + prompt */}
        <div className="flex-1 min-w-0">
          <div className="font-display font-medium text-[14px] tracking-tight truncate">{track.title}</div>
          <div className="text-[12px] text-muted-foreground truncate mt-0.5">
            {track.prompt}
          </div>
        </div>

        {/* Duration */}
        <div className="hidden sm:block text-[12px] tabular-nums shrink-0 text-muted-foreground w-10 text-right">
          {fmt(track.durationSec)}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            onClick={() => tracksStore.toggleLike(track.id)}
            className="size-8 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] transition-colors"
            aria-label={track.liked ? "Unlike" : "Like"}
          >
            <Heart className={`size-3.5 ${track.liked ? "fill-[var(--accent-orange)] text-[var(--accent-orange)]" : ""}`} strokeWidth={1.5} />
          </button>
          <button
            className="size-8 hidden sm:grid place-items-center rounded-md hover:bg-[var(--chip-bg)] transition-colors text-muted-foreground"
            aria-label="Dislike"
          >
            <ThumbsDown className="size-3.5" strokeWidth={1.5} />
          </button>
          <button
            onClick={() => {
              navigator.clipboard.writeText(track.prompt);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="size-8 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] transition-colors"
            aria-label={copied ? "Copied" : "Copy prompt"}
          >
            <Copy className="size-3.5" strokeWidth={1.5} />
          </button>
          <button
            className="size-8 hidden md:grid place-items-center rounded-md hover:bg-[var(--chip-bg)] transition-colors text-muted-foreground"
            aria-label="More"
          >
            <MoreHorizontal className="size-3.5" strokeWidth={1.5} />
          </button>
          {showDelete && (
            <button
              onClick={async () => {
                const ok = await confirmAction({
                  title: `Delete "${track.title}"?`,
                  destructive: true,
                });
                if (ok) {
                  if (isCurrent) player.stop();
                  tracksStore.remove(track.id);
                  toast.success("Track deleted");
                }
              }}
              className="size-8 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] transition-colors"
              aria-label="Delete"
            >
              <Trash2 className="size-3.5" strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <article className="rounded-xl border border-[var(--border-soft)] bg-card shadow-[var(--shadow-soft)] overflow-hidden group hover:shadow-[var(--shadow-card)] transition-shadow">
      <div className="flex gap-4 p-4">
        {/* Square cover */}
        <div className="relative shrink-0 size-28">
          <GradientCover
            seed={track.id}
            radiusClass="rounded-xl"
            className="size-28"
            icon={<Music2 className="size-3" strokeWidth={2} />}
          />
          <button
            onClick={() => player.toggle(track)}
            aria-label={playing ? "Pause" : "Play"}
            className="absolute inset-0 grid place-items-center bg-black/0 hover:bg-black/40 text-white transition-colors duration-150 opacity-0 hover:opacity-100 rounded-xl"
          >
            {playing ? <Pause className="size-6 fill-current" /> : <Play className="size-6 fill-current ml-0.5" />}
          </button>
        </div>

        {/* Info + controls */}
        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] text-muted-foreground mb-1">{track.genre}</div>
              <div className="font-display font-medium text-xl tracking-[-0.03em] truncate leading-tight">
                {track.title}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1 tabular-nums">
                {track.bpm} BPM · {track.key}
              </div>
            </div>
            <div className="flex items-center shrink-0">
              <button
                onClick={() => tracksStore.toggleLike(track.id)}
                className="size-8 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] transition-colors"
                aria-label={track.liked ? "Unlike" : "Like"}
              >
                <Heart className={`size-3.5 ${track.liked ? "fill-[var(--accent-orange)] text-[var(--accent-orange)]" : ""}`} strokeWidth={1.5} />
              </button>
              <button
                aria-label="Dislike"
                className="size-8 hidden sm:grid place-items-center rounded-md hover:bg-[var(--chip-bg)] transition-colors text-muted-foreground"
              >
                <ThumbsDown className="size-3.5" strokeWidth={1.5} />
              </button>
              <button
                aria-label="More"
                className="size-8 hidden sm:grid place-items-center rounded-md hover:bg-[var(--chip-bg)] transition-colors text-muted-foreground"
              >
                <MoreHorizontal className="size-3.5" strokeWidth={1.5} />
              </button>
              {showDelete && (
                <button
                  onClick={async () => {
                    const ok = await confirmAction({
                      title: `Delete "${track.title}"?`,
                      destructive: true,
                    });
                    if (ok) {
                      if (isCurrent) player.stop();
                      tracksStore.remove(track.id);
                      toast.success("Track deleted");
                    }
                  }}
                  className="size-8 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] transition-colors"
                  aria-label="Delete"
                >
                  <Trash2 className="size-3.5" strokeWidth={1.5} />
                </button>
              )}
            </div>
          </div>

          {/* Waveform + play */}
          <div className="flex items-center gap-3 mt-3">
            <button
              onClick={() => player.toggle(track)}
              aria-label={playing ? "Pause" : "Play"}
              className="shrink-0 size-9 grid place-items-center rounded-full bg-[var(--accent-orange)] text-white hover:opacity-90 transition-opacity"
            >
              {playing ? <Pause className="size-3.5 fill-current" /> : <Play className="size-3.5 fill-current ml-0.5" />}
            </button>
            <div className="flex-1 flex items-center gap-3 min-w-0">
              <div
                role="slider"
                aria-label="Seek"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress * 100)}
                tabIndex={0}
                onPointerDown={(e) => {
                  if (!isCurrent) player.toggle(track);
                  const el = e.currentTarget;
                  el.setPointerCapture(e.pointerId);
                  const seekTo = (clientX: number) => {
                    const rect = el.getBoundingClientRect();
                    const p = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
                    player.seek(p);
                  };
                  seekTo(e.clientX);
                  const move = (ev: PointerEvent) => seekTo(ev.clientX);
                  const up = (ev: PointerEvent) => {
                    el.releasePointerCapture(e.pointerId);
                    el.removeEventListener("pointermove", move);
                    el.removeEventListener("pointerup", up);
                    el.removeEventListener("pointercancel", up);
                  };
                  el.addEventListener("pointermove", move);
                  el.addEventListener("pointerup", up);
                  el.addEventListener("pointercancel", up);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowLeft") player.seek(Math.max(0, progress - 0.02));
                  else if (e.key === "ArrowRight") player.seek(Math.min(1, progress + 0.02));
                }}
                className="group relative flex items-end gap-[2px] h-6 flex-1 cursor-pointer touch-none select-none"
              >
                {Array.from({ length: 56 }).map((_, i) => {
                  const h = 25 + ((i * 53) % 75);
                  const reached = i / 56 < progress;
                  return (
                    <div
                      key={i}
                      style={{ height: `${h}%` }}
                      className={`flex-1 rounded-sm pointer-events-none ${reached ? "bg-[var(--accent-orange)]" : "bg-border"}`}
                    />
                  );
                })}
              </div>
              <div className="text-[11px] text-muted-foreground tabular-nums shrink-0">
                {fmt(progress * track.durationSec)}/{fmt(track.durationSec)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Prompt — soft footer */}
      <div className="border-t border-[var(--border-soft)] px-4 pt-2.5 pb-3 bg-[var(--surface-1)]/60">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] text-muted-foreground">Prompt</span>
          <button
            onClick={() => {
              navigator.clipboard.writeText(track.prompt);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
          >
            <Copy className="size-3" strokeWidth={1.5} />
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <p className="text-[13px] leading-relaxed text-foreground/85 line-clamp-2">{track.prompt}</p>
      </div>
    </article>
  );
}
