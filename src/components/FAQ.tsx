// Hairline FAQ accordion — quiet, editorial.
import { useState } from "react";
import { Plus, Minus } from "lucide-react";

export interface FAQItem {
  q: string;
  a: string;
}

interface Props {
  kicker?: string;
  title?: string;
  items: FAQItem[];
  className?: string;
}

export function FAQ({ kicker = "FAQ", title = "Questions, answered.", items, className = "" }: Props) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className={className}>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-16">
        <div className="md:col-span-4">
          <div className="kicker mb-3">{kicker}</div>
          <h2 className="display display-md">{title}</h2>
        </div>
        <div className="md:col-span-8 border-t border-border">
          {items.map((it, i) => {
            const isOpen = open === i;
            return (
              <div key={i} className="border-b border-border">
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="w-full flex items-center justify-between gap-4 py-5 text-left transition-colors duration-200 ease-out hover:text-[var(--accent-orange)]"
                  aria-expanded={isOpen}
                >
                  <span className="text-[15px] font-medium tracking-[-0.01em]">{it.q}</span>
                  <span className="size-7 grid place-items-center rounded-md bg-[var(--chip-bg)] text-foreground shrink-0">
                    {isOpen ? <Minus className="size-3.5" /> : <Plus className="size-3.5" />}
                  </span>
                </button>
                <div
                  className="grid transition-[grid-template-rows] duration-200 ease-out"
                  style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                >
                  <div className="overflow-hidden">
                    <p className="pb-5 text-[14px] text-muted-foreground leading-relaxed max-w-[60ch]">
                      {it.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
