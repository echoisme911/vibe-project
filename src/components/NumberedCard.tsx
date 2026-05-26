// Square editorial card with a numeral top-left, genre tag top-right, waveform body,
// and a play-button + label/BPM footer. Used in the home "Starters" rail.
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
      onClick={onClick}
      className="group relative flex flex-col text-left rounded-xl border border-border bg-card hover:-translate-y-0.5 hover:border-foreground/30 hover:shadow-[var(--shadow-card)] transition-[transform,box-shadow,border-color] duration-200 ease-out overflow-hidden h-[210px]"
    >
      <div className="flex items-center justify-between px-4 pt-3.5">
        <span className="font-display text-[14px] font-medium tabular-nums tracking-[-0.01em] text-muted-foreground">
          {pad}
        </span>
        <span className="inline-flex items-center h-5 px-2 rounded-full bg-[var(--chip-bg)] text-foreground/80 text-[10px] font-medium tracking-[0.04em]">
          {tag}
        </span>
      </div>
      <div className="flex-1 px-2 grid place-items-center text-[var(--accent-orange)]">
        <WaveformThumb seed={seed ?? label} accent bars={96} height={96} />
      </div>
      <div className="px-4 pb-4 flex items-center gap-3">
        <span className="size-9 grid place-items-center rounded-full bg-foreground text-background shrink-0 group-hover:bg-[var(--accent-orange)] transition-colors">
          <Play className="size-3.5 fill-current ml-0.5" strokeWidth={0} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-medium leading-tight tracking-[-0.01em] truncate">
            {label}
          </div>
          {bpm !== undefined && (
            <div className="text-[11px] text-muted-foreground tabular-nums mt-0.5">{bpm} BPM</div>
          )}
        </div>
      </div>
    </button>
  );
}
