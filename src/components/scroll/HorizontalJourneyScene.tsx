"use client";

import * as React from "react";
import { Building2, HeartHandshake, Home } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Badge } from "@/components/ui/Badge";
import { useScrollCapabilities } from "@/components/scroll/useScrollCapabilities";
import { az } from "@/lib/i18n";
import { cn } from "@/lib/cn";

const stageVisuals = [
  {
    status: "shelter" as const,
    color: "var(--status-shelter)",
    soft: "var(--status-shelter-soft)",
    Icon: Building2,
  },
  {
    status: "foster" as const,
    color: "var(--status-foster)",
    soft: "var(--status-foster-soft)",
    Icon: HeartHandshake,
  },
  {
    status: "available" as const,
    color: "var(--status-available)",
    soft: "var(--status-available-soft)",
    Icon: Home,
  },
];

export function HorizontalJourneyScene() {
  const sectionRef = React.useRef<HTMLElement>(null);
  const { prefersReducedMotion } = useScrollCapabilities();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Masaüstündə üfüqi sürüşmə + kiçik heyvan siluetinin irəliləyişi
  const trackX = useTransform(scrollYProgress, [0.05, 0.92], ["0%", "-22%"]);
  const walkerX = useTransform(scrollYProgress, [0.05, 0.92], ["4%", "88%"]);
  const lineScale = useTransform(scrollYProgress, [0.05, 0.92], [0.08, 1]);

  return (
    <section
      ref={sectionRef}
      aria-label={az.home.journeyScene.title}
      className={cn(
        "relative py-12 sm:py-16",
        !prefersReducedMotion && "lg:min-h-[175vh]"
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 lg:sticky lg:top-24">
        <div className="overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-10 lg:p-12 shadow-[var(--shadow-soft)]">
          <div className="max-w-2xl space-y-3">
            <Badge status="foster">{az.home.journeyScene.stepLabel}</Badge>
            <h2 className="font-heading text-3xl font-bold text-[var(--text)] sm:text-4xl">
              {az.home.journeyScene.title}
            </h2>
            <p className="text-base text-[var(--text-muted)]">
              {az.home.journeyScene.subtitle}
            </p>
          </div>

          {/* İrəliləyən kiçik heyvan silueti ilə yol zolağı */}
          <div className="relative mt-8 mb-6 hidden lg:block" aria-hidden="true">
            <div className="h-2.5 w-full rounded-full bg-[var(--border)]/70 overflow-hidden">
              <motion.div
                style={
                  prefersReducedMotion
                    ? { scaleX: 1, transformOrigin: "0% 50%" }
                    : { scaleX: lineScale, transformOrigin: "0% 50%" }
                }
                className="h-full w-full rounded-full bg-gradient-to-r from-[var(--status-shelter)] via-[var(--status-foster)] to-[var(--status-available)]"
              />
            </div>

            <motion.div
              style={prefersReducedMotion ? { left: "88%" } : { left: walkerX }}
              className="absolute -top-6 -translate-x-1/2"
            >
              <svg width="44" height="32" viewBox="0 0 48 34" fill="none">
                <ellipse cx="22" cy="20" rx="13" ry="8" fill="var(--primary)" />
                <circle cx="35" cy="13" r="7" fill="var(--primary)" />
                <ellipse cx="42" cy="14" rx="4" ry="3" fill="var(--primary)" />
                <path
                  d="M10 18 Q4 12 8 8"
                  stroke="var(--accent)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <line x1="15" y1="26" x2="13" y2="32" stroke="var(--primary)" strokeWidth="3.5" strokeLinecap="round" />
                <line x1="28" y1="26" x2="31" y2="32" stroke="var(--primary)" strokeWidth="3.5" strokeLinecap="round" />
              </svg>
            </motion.div>
          </div>

          {/* Masaüstündə üfüqi sürüşən yol kartları, mobildə təmiz şaquli grid */}
          <div className="mt-6 overflow-hidden">
            <motion.div
              style={prefersReducedMotion ? undefined : { x: trackX }}
              className="grid grid-cols-1 gap-5 lg:w-[126%] lg:grid-cols-3"
            >
              {az.home.journeyScene.stages.map((stage, idx) => {
                const visual = stageVisuals[idx] ?? stageVisuals[0]!;
                const Icon = visual.Icon;

                return (
                  <article
                    key={stage.id}
                    className="relative flex flex-col justify-between rounded-[22px] border border-[var(--border)] bg-[var(--bg)] p-6 shadow-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className="flex h-12 w-12 items-center justify-center rounded-2xl"
                          style={{
                            backgroundColor: visual.soft,
                            color: visual.color,
                          }}
                        >
                          <Icon className="h-6 w-6" aria-hidden="true" />
                        </span>
                        <Badge status={visual.status}>{stage.badge}</Badge>
                      </div>

                      <h3 className="mt-5 font-heading text-xl font-bold text-[var(--text)]">
                        {stage.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                        {stage.description}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center gap-2 text-xs font-semibold">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: visual.color }}
                        aria-hidden="true"
                      />
                      <span style={{ color: visual.color }}>
                        Addım 0{idx + 1}
                      </span>
                    </div>
                  </article>
                );
              })}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
