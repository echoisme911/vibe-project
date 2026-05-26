// Shared empty state — dashed panel with optional symbolic illustration.
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface EmptyStateProps {
  icon?: LucideIcon;
  illustration?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  variant?: "dashed" | "card" | "plain";
  className?: string;
}

export function EmptyState({
  icon: Icon,
  illustration,
  title,
  description,
  action,
  variant = "dashed",
  className = "",
}: EmptyStateProps) {
  const surface =
    variant === "dashed"
      ? "rounded-xl border border-dashed border-[var(--border-soft)] py-16"
      : variant === "card"
        ? "rounded-xl border border-border bg-card shadow-[var(--shadow-soft)] py-20"
        : "py-16";
  return (
    <div
      className={`flex flex-col items-center justify-center text-center px-8 ${surface} ${className}`}
    >
      {illustration ? (
        <div className="mb-6 grid place-items-center">{illustration}</div>
      ) : Icon ? (
        <div className="size-12 rounded-xl bg-[var(--chip-bg)] grid place-items-center mb-4">
          <Icon className="size-5 text-muted-foreground" strokeWidth={1.5} />
        </div>
      ) : null}
      <h3 className="font-display font-medium text-[20px] tracking-[-0.02em]">{title}</h3>
      {description && (
        <p className="text-[13.5px] text-muted-foreground mt-2 max-w-sm leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
