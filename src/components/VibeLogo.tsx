// Vibe Studio wordmark — waveform glyph (orange gradient bars) + "Vibe Studio" text.
// "Vibe" inherits foreground; "Studio" uses accent orange.
interface Props {
  className?: string;
  /** Pixel height of the rendered logo. Width auto-scales. */
  height?: number;
  /** Hide the wordmark, render only the waveform mark. */
  markOnly?: boolean;
}

export function VibeLogo({ className = "", height = 24, markOnly = false }: Props) {
  // Pyramid envelope: tiny outer bars → tall center spike. Matches the reference glyph.
  const bars = [0.26, 0.54, 0.82, 1.0, 0.82, 0.54, 0.26];
  const barW = 5;
  const gap = 3;
  const markH = 32;
  const markW = bars.length * barW + (bars.length - 1) * gap;

  return (
    <span
      className={`inline-flex items-center gap-2.5 leading-none select-none ${className}`}
      style={{ height }}
      aria-label="Vibe Studio"
    >
      <svg
        viewBox={`0 0 ${markW} ${markH}`}
        height={height}
        width={(height * markW) / markH}
        className="block shrink-0"
        aria-hidden
      >
        <defs>
          <linearGradient id="vibe-wave-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffb05a" />
            <stop offset="55%" stopColor="#ff7a2b" />
            <stop offset="100%" stopColor="#e85d18" />
          </linearGradient>
        </defs>
        {bars.map((h, i) => {
          const barH = h * markH;
          const y = (markH - barH) / 2;
          return (
            <rect
              key={i}
              x={i * (barW + gap)}
              y={y}
              width={barW}
              height={barH}
              rx={barW / 2}
              ry={barW / 2}
              fill="url(#vibe-wave-grad)"
            />
          );
        })}
      </svg>
      {!markOnly && (
        <span
          className="font-display font-bold tracking-[-0.02em]"
          style={{ fontSize: height * 0.95, lineHeight: 1 }}
        >
          <span className="text-foreground">Vibe</span>
          <span className="text-[var(--accent-orange)]"> Studio</span>
        </span>
      )}
    </span>
  );
}

