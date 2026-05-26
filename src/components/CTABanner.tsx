// Full-width orange promo banner. Used sparingly — once per page max.
import type { ReactNode } from "react";

interface Props {
  kicker?: string;
  headline: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function CTABanner({ kicker, headline, action, className = "" }: Props) {
  return (
    <div
      className={`cta-banner relative px-8 md:px-14 py-12 md:py-16 ${className}`}
    >
      <div
        aria-hidden
        className="absolute inset-0 opacity-25 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
          maskImage: "linear-gradient(to bottom, black, transparent)",
        }}
      />
      <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="max-w-2xl">
          {kicker && (
            <div className="text-[11px] uppercase tracking-[0.16em] text-white/75 font-medium mb-4">
              {kicker}
            </div>
          )}
          <div className="display display-md font-medium text-white">
            {headline}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}
