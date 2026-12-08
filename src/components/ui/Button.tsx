import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "accent" | "outline" | "soft" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--primary)] text-white dark:text-[#121A16] hover:bg-[var(--primary-hover)] shadow-[var(--shadow-soft)]",
  accent:
    "bg-[var(--accent)] text-[#222222] hover:bg-[var(--accent-hover)] shadow-[var(--shadow-soft)]",
  outline:
    "border-2 border-[var(--primary)] text-[var(--primary)] bg-transparent hover:bg-[var(--primary-soft)]",
  soft: "bg-[var(--primary-soft)] text-[var(--primary)] hover:opacity-90",
  ghost:
    "bg-transparent text-[var(--text)] hover:bg-[var(--primary-soft)]/70",
  danger:
    "bg-[var(--status-urgent)] text-white hover:opacity-90",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-[40px] px-4 py-2 text-sm gap-1.5",
  md: "min-h-[44px] px-6 py-2.5 text-sm font-semibold gap-2",
  lg: "min-h-[50px] px-7 py-3 text-base font-semibold gap-2.5",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      leftIcon,
      rightIcon,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={cn(
          "inline-flex items-center justify-center rounded-[var(--radius-button)] font-medium transition-[transform,opacity,background-color] duration-200 cursor-pointer select-none",
          "active:scale-[0.98] hover:-translate-y-0.5 disabled:opacity-55 disabled:cursor-not-allowed disabled:hover:translate-y-0",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          leftIcon
        )}
        <span>{children}</span>
        {!loading && rightIcon}
      </button>
    );
  }
);

Button.displayName = "Button";
