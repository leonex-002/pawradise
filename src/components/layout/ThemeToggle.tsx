"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { az } from "@/lib/i18n";
import { cn } from "@/lib/cn";

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? az.nav.themeLight : az.nav.themeDark}
      title={isDark ? az.nav.themeLight : az.nav.themeDark}
      className={cn(
        "inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[var(--primary)]/50 hover:text-[var(--primary)] cursor-pointer",
        className
      )}
    >
      {mounted ? (
        isDark ? (
          <Sun className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
        ) : (
          <Moon className="h-5 w-5 text-[var(--primary)]" aria-hidden="true" />
        )
      ) : (
        <span className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );
}
