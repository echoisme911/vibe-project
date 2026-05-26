// Concentric dotted radar with a tiny orange waveform pulse at center.
// Mirrors the hero illustration in the reference design.
interface Props {
  size?: number;
  className?: string;
  caption?: string;
}

export function BrandMark({ size = 320, className = "", caption = "VIBE STUDIO" }: Props) {
  // 5 vertical bars forming a small waveform glyph.
  const bars = [10, 18, 26, 18, 10];
  return (
    <div className={`relative inline-flex flex-col items-end ${className}`} style={{ width: size }}>
      <svg viewBox="0 0 320 320" width={size} height={size} className="block" aria-hidden>
        {/* Concentric dotted rings */}
        {[154, 122, 92, 64].map((r, i) => (
          <circle
            key={r}
            cx="160"
            cy="160"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="1 6"
            className="text-foreground/30"
            style={{ opacity: 1 - i * 0.15 }}
          />
        ))}

        {/* Stray dots on outer arc */}
        <circle cx="266" cy="54" r="5" fill="var(--accent-orange)" />
        <circle cx="86" cy="92" r="2" fill="currentColor" className="text-foreground/55" />
        <circle cx="242" cy="232" r="2" fill="currentColor" className="text-foreground/45" />
        <circle cx="58" cy="206" r="1.6" fill="currentColor" className="text-foreground/35" />
        <circle cx="206" cy="64" r="1.6" fill="currentColor" className="text-foreground/40" />

        {/* Center waveform */}
        <g transform="translate(160 160)">
          {bars.map((h, i) => {
            const x = (i - (bars.length - 1) / 2) * 6;
            return (
              <rect
                key={i}
                x={x - 1.5}
                y={-h}
                width="3"
                height={h * 2}
                rx="1.5"
                fill="currentColor"
                className="text-foreground"
              />
            );
          })}
        </g>
      </svg>
      {caption && (
        <div className="kicker mt-2 tracking-[0.18em]">{caption}</div>
      )}
    </div>
  );
}
