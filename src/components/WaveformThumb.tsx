// Deterministic SVG waveform — same seed always produces the same shape.
// Used inside NumberedCard and as a generic track thumbnail.

interface Props {
  seed: string;
  bars?: number;
  className?: string;
  // When true, paint with the accent orange + tiny dot overlay (the "NEW" variant).
  accent?: boolean;
  height?: number;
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
}: Props) {
  const rand = seededPRNG(seed);

  // Musical waveform: gentle global envelope + a few overlapping sine harmonics
  // + occasional transients. Produces a balanced, rhythmic shape rather than noise.
  const heights = Array.from({ length: bars }, (_, i) => {
    const t = bars <= 1 ? 0 : i / (bars - 1);
    // Soft S-curve envelope so edges fade in/out elegantly.
    const envelope =
      0.55 +
      0.45 * Math.sin(Math.PI * t) *
        (0.85 + 0.15 * Math.sin(Math.PI * 2 * t + rand() * 0.3));
    // Layered harmonics for a musical rhythm.
    const harmonic =
      0.62 +
      0.22 * Math.sin((t * 6.2 + rand() * 0.4) * Math.PI) +
      0.14 * Math.sin((t * 13.7 + rand() * 0.6) * Math.PI) +
      0.08 * Math.sin((t * 24.3 + rand() * 0.8) * Math.PI);
    // Sparse beat transients.
    const beat = rand() > 0.84 ? 0.18 + rand() * 0.18 : 0;
    return Math.max(0.14, Math.min(1, envelope * harmonic + beat));
  });

  const barW = 2;
  const gap = 1;
  const step = barW + gap;
  const width = bars * step;
  const mid = height / 2;
  const gradId = `wf-grad-${Math.abs(seed.split("").reduce((a, c) => a + c.charCodeAt(0), 0))}`;

  return (
    <div className={`relative w-full ${className}`} style={{ height }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
        aria-hidden
      >
        <defs>
          <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
            {accent ? (
              <>
                <stop offset="0%" stopColor="#ffb05a" />
                <stop offset="50%" stopColor="#ff7a2b" />
                <stop offset="100%" stopColor="#e85d18" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.85" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0.55" />
              </>
            )}
          </linearGradient>
        </defs>

        {/* Center baseline */}
        <line
          x1="0"
          x2={width}
          y1={mid}
          y2={mid}
          stroke={accent ? "var(--accent-orange)" : "currentColor"}
          strokeOpacity={accent ? 0.18 : 0.1}
          strokeWidth="0.6"
        />

        {/* Glow halo behind the bars (accent only) */}
        {accent &&
          heights.map((h, i) => {
            const barH = h * (height - 4);
            return (
              <rect
                key={`glow-${i}`}
                x={i * step - 0.4}
                y={mid - barH / 2 - 1}
                width={barW + 0.8}
                height={barH + 2}
                rx={1.4}
                fill="var(--accent-orange)"
                opacity="0.18"
              />
            );
          })}

        {/* Bars — mirrored around center for a true audio look */}
        {heights.map((h, i) => {
          const barH = h * (height - 4);
          return (
            <rect
              key={i}
              x={i * step}
              y={mid - barH / 2}
              width={barW}
              height={barH}
              rx={barW / 2}
              fill={`url(#${gradId})`}
              opacity={accent ? 0.95 : 0.7}
            />
          );
        })}

        {/* Subtle reflection underneath (accent only) */}
        {accent &&
          heights.map((h, i) => {
            const barH = h * (height - 4) * 0.35;
            return (
              <rect
                key={`reflect-${i}`}
                x={i * step}
                y={mid + (h * (height - 4)) / 2 + 0.5}
                width={barW}
                height={barH}
                rx={barW / 2}
                fill="var(--accent-orange)"
                opacity="0.12"
              />
            );
          })}
      </svg>

      {accent && (
        <div
          aria-hidden
          className="absolute inset-0 opacity-25 pointer-events-none mix-blend-overlay"
          style={{
            backgroundImage:
              "radial-gradient(var(--accent-orange) 0.8px, transparent 0.8px)",
            backgroundSize: "7px 7px",
          }}
        />
      )}
    </div>
  );
}
