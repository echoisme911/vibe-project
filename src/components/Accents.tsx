// Tiny reusable visual accents — sprinkle across pages, never dominate.
import type { ReactNode } from "react";

/* Compact dot lattice band — small decorative strip. */
export function DotBand({
  className = "",
  height = 64,
  fade = true,
}: { className?: string; height?: number; fade?: boolean }) {
  const mask = fade
    ? "linear-gradient(to right, transparent, black 15%, black 85%, transparent)"
    : undefined;
  return (
    <div
      aria-hidden
      className={`pointer-events-none w-full ${className}`}
      style={{
        height,
        backgroundImage:
          "radial-gradient(oklch(0.16 0.01 60 / 0.22) 1px, transparent 1px)",
        backgroundSize: "14px 14px",
        WebkitMaskImage: mask,
        maskImage: mask,
      }}
    />
  );
}

/* Section kicker — black pill with small orange dot. */
export function SectionKicker({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[10px] font-medium px-2.5 py-1 rounded-full bg-foreground text-background tracking-[0.04em]">
      <span className="size-1 rounded-full bg-[var(--accent-orange)]" />
      <span>{children}</span>
    </span>
  );
}

/* Small orange callout — compact stat/promo strip, never full-bleed CTA. */
export function OrangeCallout({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="inline-flex items-center gap-3 rounded-md bg-[var(--accent-orange)] text-white pl-3 pr-3.5 h-9">
      <span className="text-[10px] uppercase tracking-[0.14em] text-white/85">
        {label}
      </span>
      <span className="font-display tabular-nums text-[15px] font-semibold leading-none">
        {value}
      </span>
      {hint && (
        <span className="text-[11px] text-white/85 hidden sm:inline">{hint}</span>
      )}
    </div>
  );
}

/* Tiny orbit — a few small squares around a play tile, hero or empty-state corner. */
const ORBIT_TILES = [
  { bg: "linear-gradient(135deg,#f5d6c5,#caa68a)", x: -64, y: -8, r: -6 },
  { bg: "linear-gradient(135deg,#1f2937,#374151)", x: -34, y: -34, r: 4, dark: true },
  { bg: "linear-gradient(135deg,#fde2c7,#f7c6a0)", x: 4, y: -42, r: -3 },
  { bg: "linear-gradient(135deg,#0f172a,#1e293b)", x: 42, y: -10, r: -4, dark: true },
  { bg: "linear-gradient(135deg,#f5e4c8,#e0c79a)", x: 24, y: 28, r: 3 },
];

export function TinyOrbit({ size = 96 }: { size?: number }) {
  return (
    <div
      aria-hidden
      className="relative grid place-items-center"
      style={{ width: size * 2, height: size }}
    >
      <div className="relative z-10 size-9 grid place-items-center rounded-md bg-[var(--accent-orange)] text-white shadow-[0_8px_22px_-10px_rgba(255,107,2,0.55)]">
        <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor">
          <path d="M5 3l14 9-14 9V3z" />
        </svg>
      </div>
      {ORBIT_TILES.map((t, i) => (
        <div
          key={i}
          className="absolute size-7 rounded-md"
          style={{
            transform: `translate(${t.x}px, ${t.y}px) rotate(${t.r}deg)`,
            background: t.bg,
            boxShadow: "0 4px 14px -6px rgba(0,0,0,0.20)",
          }}
        />
      ))}
    </div>
  );
}
