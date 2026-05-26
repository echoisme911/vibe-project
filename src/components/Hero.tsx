// Hero band — chip-dark kicker + display headline with one accent-orange word.
import type { ReactNode } from "react";

interface Props {
  kicker?: string;
  /** The full headline. Use `accent` to highlight one word in orange. */
  headline: ReactNode;
  /** Optional subhead under the headline. */
  subhead?: ReactNode;
  /** Optional ChatView/Composer/etc rendered below the headline block. */
  children?: ReactNode;
  className?: string;
}

export function Hero({ kicker, headline, subhead, children, className = "" }: Props) {
  return (
    <div className={`flex flex-col items-center text-center ${className}`}>
      {kicker && (
        <span className="chip-dark mb-6">
          <span className="size-1.5 rounded-full bg-[var(--accent-orange)]" />
          <span>{kicker}</span>
        </span>
      )}
      <h1 className="display display-lg max-w-[14ch] md:max-w-[16ch]">{headline}</h1>
      {subhead && (
        <p className="text-[14px] md:text-[15px] text-muted-foreground mt-5 max-w-md leading-relaxed">
          {subhead}
        </p>
      )}
      {children && <div className="w-full mt-8">{children}</div>}
    </div>
  );
}

/** Inline helper to wrap an accent word inside the headline. */
export function Accent({ children }: { children: ReactNode }) {
  return <span className="text-[var(--accent-orange)]">{children}</span>;
}
