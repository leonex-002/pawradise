import * as React from "react";
import { cn } from "@/lib/cn";

export interface FilterChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  count?: number;
  icon?: React.ReactNode;
}

export function FilterChip({
  active = false,
  count,
  icon,
  className,
  children,
  ...props
}: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-[transform,background-color,border-color,color] duration-150 cursor-pointer",
        "hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed",
        active
          ? "bg-[var(--primary)] text-white dark:text-[#121A16] border border-[var(--primary)] shadow-sm"
          : "bg-[var(--surface)] text-[var(--text)] border border-[var(--border)] hover:border-[var(--primary)]/50 hover:bg-[var(--primary-soft)]/40",
        className
      )}
      {...props}
    >
      {icon}
      <span>{children}</span>
      {typeof count === "number" && (
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-xs font-semibold",
            active
              ? "bg-white/20 text-white dark:bg-black/15 dark:text-[#121A16]"
              : "bg-[var(--primary-soft)] text-[var(--primary)]"
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
}
