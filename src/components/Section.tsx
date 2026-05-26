// Page section wrapper — consistent max-width and horizontal padding.
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  width?: "default" | "wide";
}

export function Section({ children, className = "", width = "default" }: Props) {
  const max = width === "wide" ? "max-w-[1240px]" : "max-w-[1180px]";
  return (
    <section className={`${max} mx-auto px-6 md:px-10 ${className}`}>
      {children}
    </section>
  );
}
