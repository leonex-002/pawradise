"use client";

import * as React from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { useScrollCapabilities } from "@/components/scroll/useScrollCapabilities";
import { az } from "@/lib/i18n";

export function TailProgressBar() {
  const { prefersReducedMotion } = useScrollCapabilities();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });
  const [percent, setPercent] = React.useState(0);

  React.useEffect(() => {
    const unsubscribe = scrollYProgress.on("change", (latest) => {
      setPercent(Math.round(latest * 100));
    });
    return () => unsubscribe();
  }, [scrollYProgress]);

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <div
      role="progressbar"
      aria-label={az.home.tailProgressLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-2 bg-transparent"
    >
      <div className="relative h-1.5 w-full bg-[var(--primary-soft)]/50">
        <motion.div
          style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
          className="h-full w-full rounded-r-full bg-gradient-to-r from-[var(--primary)] via-[#3B8B6B] to-[var(--accent)]"
        />
        {/* Kiçik quyruq ucu göstəricisi */}
        <motion.div
          style={{
            left: `${Math.min(Math.max(percent, 2), 98)}%`,
          }}
          className="absolute -top-1.5 -translate-x-1/2 hidden sm:block"
          aria-hidden="true"
        >
          <svg
            width="24"
            height="18"
            viewBox="0 0 28 22"
            fill="none"
            className={percent > 85 ? "paw-tail-wag" : undefined}
          >
            <path
              d="M2 12 C9 12, 13 4, 21 5 C25 5.5, 26 9.5, 23 11.5 C19 14, 14 14, 8 15"
              stroke="var(--accent)"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="22.5" cy="7.5" r="2.2" fill="var(--primary)" />
          </svg>
        </motion.div>
      </div>
    </div>
  );
}
