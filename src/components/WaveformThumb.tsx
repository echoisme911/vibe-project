// Deterministic SVG waveform. The same seed always produces the same shape.
// Used inside NumberedCard and as a generic track thumbnail.

interface Props {
  seed: string;
  bars?: number;
  className?: string;
  // When true, render the richer accent treatment used by starter cards.
  accent?: boolean;
  height?: number;
  showProgress?: boolean;
}

function seededPRNG(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function WaveformThumb({
  seed,
  bars = 56,
  className = "",
  accent = false,
  height = 64,
  showProgress = false,
}: Props) {
  const rand = seededPRNG(seed);
  const seedValue = Math.abs(seed.split("").reduce((a, c) => a + c.charCodeAt(0), 0));

  const heights = Array.from({ length: bars }, (_, i) => {
    const t = bars <= 1 ? 0 : i / (bars - 1);
    const envelope =
      0.5 + 0.5 * Math.sin(Math.PI * t) * (0.84 + 0.16 * Math.sin(Math.PI * 2 * t + rand() * 0.3));
    const harmonic =
      0.58 +
      0.23 * Math.sin((t * 6.2 + rand() * 0.4) * Math.PI) +
      0.15 * Math.sin((t * 13.7 + rand() * 0.6) * Math.PI) +
      0.08 * Math.sin((t * 24.3 + rand() * 0.8) * Math.PI);
    const beat = rand() > 0.84 ? 0.2 + rand() * 0.18 : 0;
    return Math.max(0.12, Math.min(1, envelope * harmonic + beat));
  });

  const barW = 2;
  const gap = 1;
  const step = barW + gap;
  const width = bars * step;
  const mid = height / 2;
  const progress = accent ? 0.58 + (seedValue % 18) / 100 : 0.54;
  const progressX = width * progress;
  const gradId = `wf-grad-${seedValue}`;
  const energyGradId = `wf-energy-${seedValue}`;
  const fadeId = `wf-fade-${seedValue}`;

  const upperPath = heights
    .map((h, i) => {
      const x = i * step + barW / 2;
      const y = mid - h * (height * 0.34);
      return `L ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
  const lowerPath = heights
    .slice()
    .reverse()
    .map((h, reverseIndex) => {
      const i = heights.length - 1 - reverseIndex;
      const x = i * step + barW / 2;
      const y = mid + h * (height * 0.34);
      return `L ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");

  return (
    <div className={`relative w-full ${className}`} style={{ height }}>
      {accent && (
        <>
          <div
            aria-hidden
            className="absolute inset-x-1 top-1/2 h-px -translate-y-1/2 bg-foreground/[0.07]"
          />
          <div
            aria-hidden
            className="absolute inset-0 rounded-[inherit] opacity-60"
            style={{
              background:
                "linear-gradient(90deg, transparent, color-mix(in oklab, var(--accent-orange) 10%, transparent) 45%, transparent)",
            }}
          />
        </>
      )}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        aria-hidden
      >
        <defs>
          <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
            {accent ? (
              <>
                <stop offset="0%" stopColor="#ffbd72" />
                <stop offset="48%" stopColor="#ff6b02" />
                <stop offset="100%" stopColor="#d94a12" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.85" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0.55" />
              </>
            )}
          </linearGradient>
          <linearGradient id={energyGradId} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--accent-orange)" stopOpacity="0.06" />
            <stop offset="48%" stopColor="var(--accent-orange)" stopOpacity="0.38" />
            <stop offset="100%" stopColor="var(--accent-orange)" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id={fadeId} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="white" stopOpacity="0.24" />
            <stop offset="9%" stopColor="white" stopOpacity="1" />
            <stop offset="88%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0.3" />
          </linearGradient>
          <mask id={`${fadeId}-mask`}>
            <rect width={width} height={height} fill={`url(#${fadeId})`} />
          </mask>
        </defs>

        <line
          x1="0"
          x2={width}
          y1={mid}
          y2={mid}
          stroke={accent ? "var(--accent-orange)" : "currentColor"}
          strokeOpacity={accent ? 0.22 : 0.1}
          strokeWidth="0.6"
        />

        {accent && (
          <path
            d={`M 0 ${mid} ${upperPath} L ${width} ${mid} ${lowerPath} Z`}
            fill={`url(#${energyGradId})`}
            mask={`url(#${fadeId}-mask)`}
          />
        )}

        {heights.map((h, i) => {
          const barH = h * (height - 4);
          const x = i * step;
          const isPlayed = x <= progressX;
          return (
            <rect
              key={i}
              x={x}
              y={mid - barH / 2}
              width={barW}
              height={barH}
              rx={barW / 2}
              fill={`url(#${gradId})`}
              mask={`url(#${fadeId}-mask)`}
              opacity={accent ? (isPlayed ? 0.98 : 0.36) : 0.7}
            />
          );
        })}

        {accent && showProgress && (
          <>
            <line
              x1={progressX}
              x2={progressX}
              y1="8"
              y2={height - 8}
              stroke="var(--accent-orange)"
              strokeOpacity="0.85"
              strokeWidth="1"
            />
            <circle cx={progressX} cy={mid} r="2.8" fill="var(--accent-orange)" />
            <circle cx={progressX} cy={mid} r="6.4" fill="var(--accent-orange)" opacity="0.12" />
          </>
        )}
      </svg>

      {accent && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.16] mix-blend-multiply"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, transparent 0 8px, color-mix(in oklab, var(--foreground) 18%, transparent) 8px 9px)",
          }}
        />
      )}
    </div>
  );
}
