// Square editorial track preview used in the home "Starters" rail.
import { Play } from "lucide-react";
import { WaveformThumb } from "./WaveformThumb";

interface Props {
  number: number;
  tag: string;
  label: string;
  bpm?: number;
  seed?: string;
  onClick?: () => void;
}

export function NumberedCard({ number, tag, label, bpm, seed, onClick }: Props) {
  const pad = number.toString().padStart(2, "0");

  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative flex h-[224px] flex-col overflow-hidden rounded-xl border border-border/90 bg-card text-left shadow-[0_1px_2px_rgb(0_0_0/0.025)] transition-[transform,box-shadow,border-color,background-color] duration-200 ease-out hover:-translate-y-1 hover:border-foreground/25 hover:bg-background hover:shadow-[var(--shadow-card)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-orange)] focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      aria-label={`Use starter prompt: ${label}`}
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-28 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(160px circle at 50% 0%, color-mix(in oklab, var(--accent-orange) 16%, transparent), transparent 72%)",
        }}
      />
      <div className="relative flex items-center justify-between px-4 pt-3.5">
        <span className="font-display text-[14px] font-medium tabular-nums tracking-[-0.01em] text-muted-foreground">
          {pad}
        </span>
        <span className="inline-flex h-5 items-center rounded-full border border-border/70 bg-[var(--chip-bg)] px-2 text-[10px] font-medium tracking-[0.03em] text-foreground/75">
          {tag}
        </span>
      </div>

      <div className="relative mx-3 mt-3 grid flex-1 place-items-center overflow-hidden rounded-lg border border-border/70 bg-[var(--surface-1)] px-3 text-[var(--accent-orange)]">
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.42]"
          style={{
            backgroundImage:
              "linear-gradient(to right, color-mix(in oklab, var(--foreground) 7%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, var(--foreground) 5%, transparent) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
            maskImage: "radial-gradient(ellipse 70% 65% at 50% 50%, black, transparent 92%)",
            WebkitMaskImage: "radial-gradient(ellipse 70% 65% at 50% 50%, black, transparent 92%)",
          }}
        />
        <div
          aria-hidden
          className="absolute inset-x-4 top-1/2 h-10 -translate-y-1/2 rounded-full bg-[var(--accent-orange)]/10 blur-xl transition-opacity duration-200 group-hover:opacity-80"
        />
        <WaveformThumb seed={seed ?? label} accent showProgress bars={88} height={86} />
      </div>

      <div className="relative flex items-center gap-3 px-4 pb-4 pt-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-foreground text-background transition-colors group-hover:bg-[var(--accent-orange)]">
          <Play className="ml-0.5 size-3.5 fill-current" strokeWidth={0} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-medium leading-tight tracking-[-0.01em]">
            {label}
          </div>
          <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
            {bpm !== undefined && <span className="tabular-nums">{bpm} BPM</span>}
            <span className="size-1 rounded-full bg-[var(--accent-orange)]/70" />
            <span>prompt ready</span>
          </div>
        </div>
      </div>
    </button>
  );
}
