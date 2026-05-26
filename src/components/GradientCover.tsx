// Shared gradient cover, same visual language as the projects page covers.
// Renders a square (or custom aspect) gradient tile with radial light/shadow,
// dot pattern, and an optional small icon badge — but never displays text.

import type { ReactNode } from "react";

interface GradientCoverProps {
  // Two hues (0-360). If omitted, derive from `seed`.
  hueA?: number;
  hueB?: number;
  // Stable string used to derive hues when not explicitly provided.
  seed?: string;
  // Tailwind aspect class. Defaults to square.
  aspectClass?: string;
  // Tailwind radius class.
  radiusClass?: string;
  // Optional small icon (rendered in bottom-right pill).
  icon?: ReactNode;
  // Children render absolutely on top (e.g. play button overlays).
  children?: ReactNode;
  className?: string;
}

function hashSeed(seed: string): [number, number] {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  const a = Math.abs(h) % 360;
  const b = (a + 60 + (Math.abs(h >> 8) % 180)) % 360;
  return [a, b];
}

export function GradientCover({
  hueA,
  hueB,
  seed = "x",
  aspectClass = "aspect-square",
  radiusClass = "rounded-xl",
  icon,
  children,
  className = "",
}: GradientCoverProps) {
  const [a, b] = hueA != null && hueB != null ? [hueA, hueB] : hashSeed(seed);
  const bg = `linear-gradient(135deg, oklch(0.78 0.16 ${a}), oklch(0.62 0.18 ${b}))`;
  return (
    <div
      className={`${aspectClass} ${radiusClass} relative overflow-hidden ring-1 ring-black/5 shadow-sm ${className}`}
      style={{ background: bg }}
    >
      <div
        className="absolute inset-0 opacity-40 mix-blend-overlay pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 30% 20%, rgba(255,255,255,0.6), transparent 50%), radial-gradient(circle at 75% 80%, rgba(0,0,0,0.3), transparent 55%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: "12px 12px",
        }}
      />
      {icon && (
        <div className="absolute bottom-2 right-2 size-6 rounded-full bg-white/25 backdrop-blur grid place-items-center text-white">
          {icon}
        </div>
      )}
      {children}
    </div>
  );
}
