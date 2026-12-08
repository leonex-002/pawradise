"use client";

import * as React from "react";

export interface ScrollCapabilities {
  supportsCssScrollTimeline: boolean;
  prefersReducedMotion: boolean;
}

export function useScrollCapabilities(): ScrollCapabilities {
  const [caps, setCaps] = React.useState<ScrollCapabilities>({
    supportsCssScrollTimeline: true,
    prefersReducedMotion: false,
  });

  React.useEffect(() => {
    const supportsTimeline =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("animation-timeline: scroll()") &&
      CSS.supports("animation-timeline: view()");

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      setCaps({
        supportsCssScrollTimeline: supportsTimeline,
        prefersReducedMotion: mediaQuery.matches,
      });
    };

    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, []);

  return caps;
}
