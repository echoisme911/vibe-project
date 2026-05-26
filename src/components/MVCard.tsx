// Reusable MV card — gradient cover (no text), matching project page covers.

import { useEffect, useState } from "react";
import { Copy, Heart, Pause, Play, Trash2 } from "lucide-react";
import { mvStore, type MusicVideo } from "@/lib/chat-store";
import { GradientCover } from "@/components/GradientCover";
import { confirmAction } from "@/lib/confirm";
import { toast } from "sonner";

interface MVCardProps {
  mv: MusicVideo;
  showDelete?: boolean;
  compact?: boolean;
}

export function MVCard({ mv, showDelete = false, compact = false }: MVCardProps) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const start = Date.now() - progress * mv.durationSec * 1000;
    const id = setInterval(() => {
      const elapsed = (Date.now() - start) / 1000;
      const p = Math.min(elapsed / mv.durationSec, 1);
      setProgress(p);
      if (p >= 1) {
        setPlaying(false);
        setProgress(0);
      }
    }, 100);
    return () => clearInterval(id);
  }, [playing, mv.durationSec]);

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  if (compact) {
    return (
      <div className="group flex items-center gap-4 px-4 py-3 hover:bg-[var(--surface-1)] transition-colors duration-150">
        <div className="relative shrink-0 w-24 aspect-video overflow-hidden">
          <GradientCover
            seed={mv.id}
            aspectClass="aspect-video"
            radiusClass="rounded-lg"
            className="w-24"
          />
          <button
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause" : "Play"}
            className="absolute inset-0 grid place-items-center bg-black/0 hover:bg-black/40 text-white transition-colors opacity-0 hover:opacity-100 rounded-lg"
          >
            {playing ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current ml-0.5" />}
          </button>
          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-black/20 z-10">
            <div className="h-full bg-white" style={{ width: `${progress * 100}%` }} />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="font-display font-medium text-[15px] tracking-tight truncate">{mv.title}</div>
          <div className="text-[11px] text-muted-foreground truncate mt-0.5">
            {mv.style} · {mv.scene} · {fmt(mv.durationSec)}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => mvStore.toggleLike(mv.id)}
            aria-label={mv.liked ? "Unlike" : "Like"}
            className="size-8 grid place-items-center rounded-md hover:bg-[var(--chip-bg)]"
          >
            <Heart className={`size-3.5 ${mv.liked ? "fill-[var(--accent-orange)] text-[var(--accent-orange)]" : ""}`} strokeWidth={1.5} />
          </button>
          <button
            onClick={() => {
              navigator.clipboard.writeText(mv.prompt);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            aria-label={copied ? "Copied" : "Copy prompt"}
            className="size-8 grid place-items-center rounded-md hover:bg-[var(--chip-bg)]"
          >
            <Copy className="size-3.5" strokeWidth={1.5} />
          </button>
          {showDelete && (
            <button
              onClick={async () => {
                const ok = await confirmAction({
                  title: `Delete "${mv.title}"?`,
                  destructive: true,
                });
                if (ok) {
                  mvStore.remove(mv.id);
                  toast.success("Music video deleted");
                }
              }}
              aria-label="Delete"
              className="size-8 grid place-items-center rounded-md hover:bg-[var(--chip-bg)]"
            >
              <Trash2 className="size-3.5" strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <article className="rounded-xl border border-[var(--border-soft)] bg-card shadow-[var(--shadow-soft)] overflow-hidden hover:shadow-[var(--shadow-card)] transition-shadow">
      {/* Video preview — gradient cover, no text */}
      <div className="relative aspect-video w-full overflow-hidden">
        <GradientCover
          seed={mv.id}
          aspectClass="aspect-video"
          radiusClass="rounded-none"
          className="w-full"
        />
        {playing && (
          <div
            className="absolute inset-0 opacity-40 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at 30% 40%, var(--accent-orange-soft), transparent 50%), radial-gradient(circle at 70% 60%, var(--accent-orange-soft), transparent 55%)",
              animation: "mv-shimmer 4s ease-in-out infinite",
            }}
          />
        )}

        <button
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? "Pause" : "Play"}
          className="absolute inset-0 m-auto size-14 grid place-items-center rounded-full bg-[var(--accent-orange)] text-white shadow-[var(--shadow-card)] hover:opacity-90 transition-opacity"
        >
          {playing ? <Pause className="size-5 fill-current" /> : <Play className="size-5 fill-current ml-0.5" />}
        </button>

        {/* Progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/20 z-10">
          <div
            className="h-full bg-[var(--accent-orange)] transition-[width] duration-100 ease-linear"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-start gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="text-[11px] text-muted-foreground mb-1">{mv.style}</div>
            <div className="font-display font-medium text-2xl tracking-[-0.035em] truncate leading-tight">
              {mv.title}
            </div>
            <div className="text-[11px] text-muted-foreground mt-1">
              {mv.scene}
            </div>
          </div>
          <button
            onClick={() => mvStore.toggleLike(mv.id)}
            className="size-9 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] transition-colors"
            title={mv.liked ? "Unlike" : "Like"}
          >
            <Heart className={`size-4 ${mv.liked ? "fill-[var(--accent-orange)] text-[var(--accent-orange)]" : ""}`} strokeWidth={1.5} />
          </button>
          {showDelete && (
            <button
              onClick={async () => {
                const ok = await confirmAction({
                  title: `Delete "${mv.title}"?`,
                  destructive: true,
                });
                if (ok) {
                  mvStore.remove(mv.id);
                  toast.success("Music video deleted");
                }
              }}
              className="size-9 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] transition-colors"
              title="Delete"
            >
              <Trash2 className="size-3.5" strokeWidth={1.5} />
            </button>
          )}
        </div>

        {/* Prompt */}
        <div className="border-t border-[var(--border-soft)] pt-3 mt-3 -mx-5 px-5 bg-[var(--surface-1)]/60 -mb-5 pb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] text-muted-foreground">Prompt</span>
            <button
              onClick={() => {
                navigator.clipboard.writeText(mv.prompt);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
            >
              <Copy className="size-3" strokeWidth={1.5} />
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="text-[13px] leading-relaxed text-foreground/85">&ldquo;{mv.prompt}&rdquo;</p>
        </div>
      </div>
    </article>
  );
}
