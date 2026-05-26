// Wraps children in a dot-grid panel with a soft top-to-bottom fade.
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  fade?: boolean;
}

export function DotCanvas({ children, className = "", fade = true }: Props) {
  return (
    <div className={`relative ${className}`}>
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(var(--dot-color) 1px, transparent 1px)",
          backgroundSize: "14px 14px",
          backgroundPosition: "center",
          maskImage: fade
            ? "radial-gradient(ellipse 90% 70% at 50% 50%, black 40%, transparent 100%)"
            : undefined,
          WebkitMaskImage: fade
            ? "radial-gradient(ellipse 90% 70% at 50% 50%, black 40%, transparent 100%)"
            : undefined,
        }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}
