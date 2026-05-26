// Standardized action button — square corners, h-9 default, three variants.
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "outline";
type Size = "sm" | "md";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
}

const variantClass: Record<Variant, string> = {
  primary: "bg-[var(--accent-orange)] text-white hover:opacity-90",
  secondary: "bg-foreground text-background hover:opacity-90",
  ghost: "bg-[var(--chip-bg)] text-foreground hover:bg-[var(--surface-2)]",
  outline:
    "border border-[var(--border-soft)] bg-background text-foreground hover:bg-[var(--chip-bg)]",
};

const sizeClass: Record<Size, string> = {
  sm: "h-8 px-3 text-[12px] gap-1.5",
  md: "h-9 px-4 text-[13px] gap-2",
};

export const ActionButton = forwardRef<HTMLButtonElement, Props>(function ActionButton(
  {
    variant = "primary",
    size = "md",
    leadingIcon,
    trailingIcon,
    className = "",
    children,
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      className={`inline-flex items-center justify-center rounded-md font-medium transition-[background-color,opacity,color] duration-150 ease-out disabled:opacity-50 disabled:cursor-not-allowed ${variantClass[variant]} ${sizeClass[size]} ${className}`}
      {...rest}
    >
      {leadingIcon}
      {children != null && <span>{children}</span>}
      {trailingIcon}
    </button>
  );
});
