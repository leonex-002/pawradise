import Image from "next/image";
import { az } from "@/lib/i18n";
import { cn } from "@/lib/cn";

interface PawradiseLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  showTagline?: boolean;
  className?: string;
}

const dimensionMap = {
  sm: 36,
  md: 46,
  lg: 72,
};

export function PawradiseLogo({
  size = "md",
  showWordmark = true,
  showTagline = false,
  className,
}: PawradiseLogoProps) {
  const px = dimensionMap[size];

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-2xl transition-colors",
          "bg-white/95 dark:bg-[#FFF8EE] p-1 shadow-xs ring-1 ring-[var(--border)]/70"
        )}
        style={{ width: px + 8, height: px + 8 }}
      >
        <Image
          src="/brand/pawradise-logo.png"
          alt={az.brand.logoAlt}
          width={px}
          height={px}
          className="object-contain"
          priority={size !== "lg"}
        />
      </span>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-heading font-bold tracking-tight text-[var(--primary)]",
              size === "sm" && "text-lg",
              size === "md" && "text-xl",
              size === "lg" && "text-3xl"
            )}
          >
            {az.brand.name}
          </span>
          {showTagline && (
            <span className="mt-1 text-xs font-medium text-[var(--text-muted)]">
              {az.brand.tagline}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
