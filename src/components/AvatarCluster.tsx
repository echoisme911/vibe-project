// Floating avatar cluster used on the hero — Fourmula-inspired.
// 6 small rounded squares orbit around a center "play" tile.
import { Play } from "lucide-react";

const items = [
  { bg: "linear-gradient(135deg,#f5d6c5,#caa68a)", x: -180, y: -10, r: -6, size: 56, label: "MA" },
  { bg: "linear-gradient(135deg,#1f2937,#374151)", x: -90, y: -70, r: 4, size: 56, label: "JL", dark: true },
  { bg: "linear-gradient(135deg,#fde2c7,#f7c6a0)", x: 10, y: -90, r: -3, size: 64, label: "VK" },
  { bg: "linear-gradient(135deg,#e9e3d8,#cdc6b9)", x: 110, y: -60, r: 5, size: 56, label: "SO" },
  { bg: "linear-gradient(135deg,#0f172a,#1e293b)", x: 170, y: 20, r: -4, size: 56, label: "RE", dark: true },
  { bg: "linear-gradient(135deg,#f5e4c8,#e0c79a)", x: -40, y: 60, r: 3, size: 56, label: "AD" },
];

export function AvatarCluster({ className = "" }: { className?: string }) {
  return (
    <div className={`relative h-[180px] w-full grid place-items-center ${className}`} aria-hidden>
      {/* Center play tile */}
      <div className="relative z-10 size-16 grid place-items-center rounded-xl bg-[var(--accent-orange)] text-white shadow-[0_10px_30px_-10px_rgba(255,107,2,0.55)]">
        <Play className="size-5 fill-current" strokeWidth={0} />
      </div>
      {items.map((it, i) => (
        <div
          key={i}
          className="absolute rounded-xl overflow-hidden grid place-items-center font-display text-[11px] tracking-[0.12em] uppercase"
          style={{
            transform: `translate(${it.x}px, ${it.y}px) rotate(${it.r}deg)`,
            width: it.size,
            height: it.size,
            background: it.bg,
            color: it.dark ? "#fff" : "#1a1a1a",
            boxShadow: "0 6px 20px -8px rgba(0,0,0,0.18)",
          }}
        >
          {it.label}
        </div>
      ))}
    </div>
  );
}
