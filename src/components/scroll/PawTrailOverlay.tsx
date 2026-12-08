"use client";

import * as React from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useScrollCapabilities } from "@/components/scroll/useScrollCapabilities";

const pawStops: Array<{
  x: number;
  y: number;
  rotate: number;
  kind: "dog" | "cat";
}> = [
  { x: 64, y: 120, rotate: 20, kind: "dog" },
  { x: 118, y: 270, rotate: -14, kind: "cat" },
  { x: 58, y: 440, rotate: 16, kind: "dog" },
  { x: 132, y: 620, rotate: -18, kind: "cat" },
  { x: 74, y: 820, rotate: 14, kind: "dog" },
  { x: 128, y: 1030, rotate: -16, kind: "cat" },
  { x: 66, y: 1250, rotate: 18, kind: "dog" },
  { x: 124, y: 1470, rotate: -12, kind: "cat" },
  { x: 72, y: 1690, rotate: 15, kind: "dog" },
  { x: 118, y: 1920, rotate: -10, kind: "cat" },
  { x: 84, y: 2150, rotate: 8, kind: "dog" },
];

export function PawTrailOverlay() {
  const { supportsCssScrollTimeline, prefersReducedMotion } =
    useScrollCapabilities();
  const { scrollYProgress } = useScroll();
  const fallbackOffset = useTransform(scrollYProgress, [0.02, 0.92], [2400, 0]);

  const useFallback = !supportsCssScrollTimeline && !prefersReducedMotion;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-y-0 left-0 z-0 hidden w-44 opacity-35 dark:opacity-25 2xl:block"
    >
      <svg
        viewBox="0 0 180 2300"
        fill="none"
        preserveAspectRatio="xMidYMin slice"
        className="h-full w-full"
      >
        {/* Səhifə boyu əyri pəncə yolu */}
        {useFallback ? (
          <motion.path
            d="M 64 40 C 140 200, 20 380, 128 580 C 168 740, 24 920, 124 1140 C 164 1340, 28 1560, 118 1820 C 142 1980, 62 2120, 92 2260"
            stroke="var(--primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="2400"
            style={{ strokeDashoffset: fallbackOffset }}
          />
        ) : (
          <path
            d="M 64 40 C 140 200, 20 380, 128 580 C 168 740, 24 920, 124 1140 C 164 1340, 28 1560, 118 1820 C 142 1980, 62 2120, 92 2260"
            stroke="var(--primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="css-scroll-paw-trail"
          />
        )}

        {/* Növbələşən it və pişik pəncə izləri */}
        {pawStops.map((stop, idx) => (
          <g
            key={idx}
            transform={`translate(${stop.x}, ${stop.y}) rotate(${stop.rotate})`}
            fill={stop.kind === "dog" ? "var(--primary)" : "var(--accent)"}
            opacity={0.75}
          >
            {stop.kind === "dog" ? (
              <>
                <ellipse cx="0" cy="6" rx="7" ry="5.5" />
                <circle cx="-8" cy="-3" r="2.6" />
                <circle cx="-2.8" cy="-6.5" r="2.8" />
                <circle cx="3.2" cy="-6.5" r="2.8" />
                <circle cx="8.2" cy="-3" r="2.6" />
              </>
            ) : (
              <>
                <ellipse cx="0" cy="5" rx="5.5" ry="4.5" />
                <circle cx="-6.5" cy="-2.5" r="2.1" />
                <circle cx="-2" cy="-5.5" r="2.2" />
                <circle cx="2.5" cy="-5.5" r="2.2" />
                <circle cx="6.8" cy="-2.5" r="2.1" />
              </>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}
