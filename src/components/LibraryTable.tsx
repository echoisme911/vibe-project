// Editorial library table — uppercase headers, hairline rows, hover highlight.
// Used on the Home page to surface the user's recent assets across types.
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Music as MusicIcon, Film, LayoutGrid } from "lucide-react";

export interface LibraryRow {
  id: string;
  name: string;
  type: "Song" | "MV" | "Space";
  updatedAt: number;
  to: string;
}

function relTime(ts: number): string {
  const diff = (Date.now() - ts) / 1000;
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(ts).toLocaleDateString();
}

const TYPE_ICON = {
  Song: MusicIcon,
  MV: Film,
  Space: LayoutGrid,
} as const;

export function LibraryTable({ rows }: { rows: LibraryRow[] }) {
  if (rows.length === 0) {
    return (
      <div className="border-y border-border py-16 text-center">
        <div className="kicker mb-3">Your library is empty</div>
        <div className="font-display text-[20px] tracking-[-0.015em]">
          Compose your first track →
        </div>
      </div>
    );
  }
  return (
    <div className="border-t border-border">
      <div className="grid grid-cols-[1fr_120px_120px_36px] gap-4 px-4 h-9 items-center text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
        <div>Name</div>
        <div>Type</div>
        <div>Updated</div>
        <div />
      </div>
      <ul className="border-t border-border">
        {rows.map((r) => {
          const Icon = TYPE_ICON[r.type];
          return (
            <li
              key={r.id}
              className="grid grid-cols-[1fr_120px_120px_36px] gap-4 px-4 h-12 items-center border-b border-border last:border-b-0 hover:bg-[var(--chip-bg)] transition-colors"
            >
              <Link
                to={r.to}
                className="flex items-center gap-3 min-w-0 group"
              >
                <span className="size-7 grid place-items-center rounded-md bg-[var(--chip-bg)] text-muted-foreground group-hover:text-foreground transition-colors shrink-0">
                  <Icon className="size-3.5" strokeWidth={1.75} />
                </span>
                <span className="text-[13px] font-medium truncate">{r.name}</span>
              </Link>
              <div className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                {r.type}
              </div>
              <div className="text-[12px] tabular-nums text-muted-foreground">
                {relTime(r.updatedAt)}
              </div>
              <Link
                to={r.to}
                className="size-7 grid place-items-center rounded-md text-muted-foreground hover:bg-foreground hover:text-background transition-colors"
                aria-label="Open"
              >
                <ArrowUpRight className="size-3.5" strokeWidth={2} />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
