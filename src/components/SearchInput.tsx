// Square-cornered search input, used across list pages.
import { Search, X } from "lucide-react";

interface Props {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}

export function SearchInput({ value, onChange, placeholder, className = "" }: Props) {
  return (
    <div
      className={`flex items-center gap-2 rounded-lg border border-[var(--border-soft)] bg-background px-3 h-9 transition-colors duration-150 focus-within:border-foreground/40 ${className}`}
    >
      <Search className="size-3.5 text-muted-foreground shrink-0" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 bg-transparent outline-none text-[13px] placeholder:text-muted-foreground min-w-0"
      />
      {value && (
        <button
          onClick={() => onChange("")}
          className="text-muted-foreground hover:text-foreground"
          aria-label="Clear search"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}
