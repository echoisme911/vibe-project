// Page toolbar — sits below PageHeader with primary CTA, segments, and search.
import type { ReactNode } from "react";

interface Props {
  primary?: ReactNode;
  segments?: ReactNode;
  actions?: ReactNode;
  search?: ReactNode;
  className?: string;
}

export function Toolbar({ primary, segments, actions, search, className = "" }: Props) {
  const hasLeft = primary || segments || actions;
  return (
    <div className={`flex items-center gap-3 flex-wrap ${className}`}>
      {primary}
      {segments}
      {actions}
      {search && (
        <div className={`${hasLeft ? "ml-auto" : ""} w-full sm:w-72`}>{search}</div>
      )}
    </div>
  );
}
