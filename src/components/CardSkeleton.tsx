// Reusable skeleton placeholders for list pages.
import { Skeleton } from "@/components/ui/skeleton";

export function CardSkeletonGrid({
  count = 6,
  aspect = "aspect-square",
}: {
  count?: number;
  aspect?: string;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex flex-col gap-3">
          <Skeleton className={`${aspect} rounded-xl`} />
          <div className="flex items-start gap-2">
            <div className="flex-1 min-w-0 space-y-1.5">
              <Skeleton className="h-3.5 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
