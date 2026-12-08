import * as React from "react";
import { cn } from "@/lib/cn";

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-2xl bg-[var(--primary-soft)]/80",
        className
      )}
      {...props}
    />
  );
}

export function AnimalCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-[var(--radius-card)] bg-[var(--surface)] border border-[var(--border)] p-3 shadow-[var(--shadow-soft)]"
    >
      <Skeleton className="aspect-[4/3] w-full rounded-[18px]" />
      <div className="mt-4 space-y-2.5 px-1 pb-2">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-6 w-32 rounded-lg" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
        <Skeleton className="h-4 w-44 rounded-lg" />
        <div className="flex gap-2 pt-2">
          <Skeleton className="h-10 flex-1 rounded-full" />
          <Skeleton className="h-10 w-10 rounded-full" />
        </div>
      </div>
    </div>
  );
}
