import * as React from "react";
import { PawIcon } from "@/components/ui/AnimalIcons";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--radius-card)] border border-dashed border-[var(--border)] bg-[var(--surface)]/80 px-6 py-12 text-center",
        className
      )}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
        <PawIcon size={32} />
      </div>
      <h3 className="mt-4 font-heading text-xl font-bold text-[var(--text)]">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button variant="primary" size="md" onClick={onAction} className="mt-6">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
