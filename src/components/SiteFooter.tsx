// Dark footer that always stays on the dark canvas (matches reference).
import { Link } from "@tanstack/react-router";

type FooterLink = { label: string; to?: string };

const PRODUCT: FooterLink[] = [
  { label: "Songs", to: "/music" },
  { label: "Music Videos", to: "/mv" },
  { label: "Templates", to: "/templates" },
  { label: "Spaces", to: "/projects" },
];
const COMPANY: FooterLink[] = [
  { label: "About" },
  { label: "Blog" },
  { label: "Pricing" },
  { label: "Careers" },
];
const LEGAL: FooterLink[] = [
  { label: "Terms" },
  { label: "Privacy" },
  { label: "Cookies" },
];

function FooterColumn({ title, items }: { title: string; items: FooterLink[] }) {
  return (
    <div className="md:col-span-2">
      <div className="kicker text-muted-foreground mb-3">{title}</div>
      <ul className="space-y-2 text-[14px] text-foreground/85">
        {items.map((item) =>
          item.to ? (
            <li key={item.label}>
              <Link
                to={item.to}
                className="hover:text-foreground transition-colors"
              >
                {item.label}
              </Link>
            </li>
          ) : (
            <li
              key={item.label}
              className="text-foreground/55 cursor-not-allowed select-none"
              title="Coming soon"
            >
              {item.label}
            </li>
          ),
        )}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer
      className="relative mt-20 overflow-hidden border-t border-[color:var(--border)]"
      style={{ background: "var(--background)", color: "var(--foreground)" }}
    >
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-40 opacity-40 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.18) 1px, transparent 1px)",
          backgroundSize: "14px 14px",
        }}
      />
      <div className="relative max-w-[1240px] mx-auto px-6 md:px-10 pt-14 pb-8">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-10">
          <div className="col-span-2 md:col-span-6">
            <div className="kicker text-muted-foreground">Vibe Studio</div>
            <p className="mt-4 text-[15px] leading-relaxed text-foreground/80 max-w-md">
              From a single line of language to ready-to-publish songs, music
              videos and visuals — all in one workspace.
            </p>
          </div>
          <FooterColumn title="Product" items={PRODUCT} />
          <FooterColumn title="Company" items={COMPANY} />
          <FooterColumn title="Legal" items={LEGAL} />
        </div>

        <div className="mt-12 pt-6 border-t border-[color:var(--border)] flex items-center justify-between text-[12px] text-muted-foreground">
          <span>© {new Date().getFullYear()} Vibe Studio. All rights reserved.</span>
          <span className="tabular-nums">v1.0</span>
        </div>
      </div>
    </footer>
  );
}
