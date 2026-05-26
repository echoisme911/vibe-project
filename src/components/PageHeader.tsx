// Unified page header — kicker + icon tile + display title + count + actions slot.
// Optional view toggle and toolbar row beneath a hairline.
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { LayoutGrid, List } from "lucide-react";

export type ViewMode = "grid" | "list";

interface PageHeaderProps {
  icon?: LucideIcon;
  kicker?: string;
  title: string;
  subtitle?: string;
  count?: number;
  countLabel?: string;
  view?: ViewMode;
  onViewChange?: (v: ViewMode) => void;
  actions?: ReactNode;
  toolbar?: ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  count,
  countLabel,
  view,
  onViewChange,
  actions,
  toolbar,
}: PageHeaderProps) {
  return (
    <header className="mb-8">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div className="min-w-0">
          <h1 className="display display-md truncate">
            {title}
          </h1>
          {(subtitle || typeof count === "number") && (
            <div className="text-[13px] text-muted-foreground mt-2 tabular-nums">
              {typeof count === "number" && (
                <span>
                  {count} {countLabel ?? (count === 1 ? "item" : "items")}
                </span>
              )}
              {subtitle && (
                <span>
                  {typeof count === "number" ? " · " : ""}
                  {subtitle}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {actions}
          {view && onViewChange && (
            <div className="inline-flex items-center rounded-lg bg-[var(--chip-bg)] p-1 border border-[var(--border-soft)]">
              <button
                onClick={() => onViewChange("grid")}
                aria-label="Grid view"
                className={`size-7 grid place-items-center rounded-md transition-colors duration-150 ${
                  view === "grid"
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground"
                }`}
              >
                <LayoutGrid className="size-3.5" strokeWidth={1.75} />
              </button>
              <button
                onClick={() => onViewChange("list")}
                aria-label="List view"
                className={`size-7 grid place-items-center rounded-md transition-colors duration-150 ${
                  view === "list"
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground"
                }`}
              >
                <List className="size-3.5" strokeWidth={1.75} />
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="mt-6 h-px bg-border" />
      {toolbar && <div className="mt-4">{toolbar}</div>}
    </header>
  );
}

const VIEW_KEY_PREFIX = "vibe.view.";

export function readView(key: string, fallback: ViewMode = "grid"): ViewMode {
  if (typeof window === "undefined") return fallback;
  const v = window.localStorage.getItem(VIEW_KEY_PREFIX + key);
  return v === "grid" || v === "list" ? v : fallback;
}

export function writeView(key: string, value: ViewMode) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(VIEW_KEY_PREFIX + key, value);
}
