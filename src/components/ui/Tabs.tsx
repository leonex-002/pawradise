"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface TabOption {
  id: string;
  label: string;
  badge?: number;
}

interface TabsProps {
  items: TabOption[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
}

export function Tabs({ items, value, onChange, className }: TabsProps) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex flex-wrap items-center gap-1.5 rounded-full bg-[var(--primary-soft)]/70 p-1.5 border border-[var(--border)]",
        className
      )}
    >
      {items.map((item) => {
        const isActive = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={cn(
              "inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition-all duration-150 cursor-pointer",
              isActive
                ? "bg-[var(--surface)] text-[var(--primary)] shadow-xs"
                : "text-[var(--text-muted)] hover:text-[var(--text)]"
            )}
          >
            <span>{item.label}</span>
            {typeof item.badge === "number" && (
              <span className="rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-xs text-[var(--primary)]">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
