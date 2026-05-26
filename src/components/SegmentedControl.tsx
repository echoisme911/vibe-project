// Square-cornered segmented control. Replaces the legacy seg-pill utility.
interface Item<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface Props<T extends string> {
  items: Item<T>[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}

export function SegmentedControl<T extends string>({
  items,
  value,
  onChange,
  className = "",
}: Props<T>) {
  return (
    <div
      className={`inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--chip-bg)] border border-[var(--border-soft)] ${className}`}
    >
      {items.map((it) => {
        const active = it.value === value;
        return (
          <button
            key={it.value}
            onClick={() => onChange(it.value)}
            className={`px-3 h-7 inline-flex items-center rounded-md text-[12.5px] font-medium transition-colors duration-150 ${
              active
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {it.label}
            {typeof it.count === "number" && (
              <span className="ml-1.5 text-muted-foreground font-normal tabular-nums">
                ({it.count})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
