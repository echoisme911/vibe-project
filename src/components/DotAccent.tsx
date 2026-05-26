// Subtle 2D dot lattice accent — Fourmula-style decorative band.
// Renders a fading dot grid; default sits at the bottom of a page.

interface DotAccentProps {
  className?: string;
  height?: string; // tailwind height utility, e.g. "h-48"
  position?: "bottom" | "top";
}

export function DotAccent({
  className = "",
  height = "h-56",
  position = "bottom",
}: DotAccentProps) {
  const fade =
    position === "bottom"
      ? "linear-gradient(to bottom, transparent 0%, black 60%)"
      : "linear-gradient(to top, transparent 0%, black 60%)";
  return (
    <div
      aria-hidden
      className={`pointer-events-none w-full ${height} ${className}`}
      style={{
        backgroundImage:
          "radial-gradient(oklch(0.16 0.01 60 / 0.22) 1px, transparent 1px)",
        backgroundSize: "16px 16px",
        WebkitMaskImage: fade,
        maskImage: fade,
      }}
    />
  );
}
