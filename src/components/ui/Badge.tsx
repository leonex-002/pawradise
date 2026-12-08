import * as React from "react";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  HeartHandshake,
  Home,
  Search,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/cn";

export type BadgeStatus =
  | "available"
  | "urgent"
  | "foster"
  | "adopted"
  | "shelter"
  | "lost"
  | "demo"
  | "neutral";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status?: BadgeStatus;
  showIcon?: boolean;
}

const statusStyles: Record<BadgeStatus, string> = {
  available:
    "bg-[var(--status-available-soft)] text-[var(--status-available)] border border-[var(--status-available)]/25",
  urgent:
    "bg-[var(--status-urgent-soft)] text-[var(--status-urgent)] border border-[var(--status-urgent)]/30",
  foster:
    "bg-[var(--status-foster-soft)] text-[var(--status-foster)] border border-[var(--status-foster)]/25",
  shelter:
    "bg-[var(--status-shelter-soft)] text-[var(--status-shelter)] border border-[var(--status-shelter)]/25",
  lost:
    "bg-[var(--status-lost-soft)] text-[var(--status-lost)] border border-[var(--status-lost)]/30",
  adopted:
    "bg-[var(--status-adopted-soft)] text-[var(--status-adopted)] border border-[var(--status-adopted)]/25",
  demo:
    "bg-[var(--accent-soft)] text-[#9A4E10] dark:text-[var(--accent)] border border-[var(--accent)]/40 uppercase tracking-wider font-bold",
  neutral:
    "bg-[var(--surface)] text-[var(--text-muted)] border border-[var(--border)]",
};

const statusIcons: Record<BadgeStatus, React.ReactNode> = {
  available: <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  urgent: <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  foster: <HeartHandshake className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  shelter: <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  lost: <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  adopted: <Home className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  demo: <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />,
  neutral: null,
};

export function Badge({
  status = "neutral",
  showIcon = true,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold leading-tight",
        statusStyles[status],
        className
      )}
      {...props}
    >
      {showIcon && statusIcons[status]}
      <span>{children}</span>
    </span>
  );
}
