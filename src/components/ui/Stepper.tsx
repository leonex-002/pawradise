import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

interface StepperProps {
  steps: readonly string[];
  currentStep: number;
  onStepClick?: (index: number) => void;
  className?: string;
}

export function Stepper({
  steps,
  currentStep,
  onStepClick,
  className,
}: StepperProps) {
  return (
    <ol
      aria-label="Addımlar"
      className={cn("flex flex-wrap items-center gap-3", className)}
    >
      {steps.map((label, index) => {
        const isDone = index < currentStep;
        const isCurrent = index === currentStep;
        const interactive = Boolean(onStepClick);

        return (
          <li key={label} className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={!interactive}
              onClick={() => onStepClick?.(index)}
              aria-current={isCurrent ? "step" : undefined}
              className={cn(
                "flex min-h-[44px] items-center gap-2.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                interactive && "cursor-pointer hover:bg-[var(--primary-soft)]/60",
                isCurrent &&
                  "bg-[var(--primary-soft)] text-[var(--primary)] font-semibold",
                !isCurrent && "text-[var(--text-muted)]"
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                  isDone && "bg-[var(--primary)] text-white dark:text-[#121A16]",
                  isCurrent &&
                    "bg-[var(--accent)] text-[#222222]",
                  !isDone &&
                    !isCurrent &&
                    "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]"
                )}
              >
                {isDone ? <Check className="h-4 w-4" aria-hidden="true" /> : index + 1}
              </span>
              <span>{label}</span>
            </button>
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={cn(
                  "hidden h-0.5 w-6 rounded-full sm:block",
                  isDone ? "bg-[var(--primary)]" : "bg-[var(--border)]"
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
