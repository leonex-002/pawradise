"use client";

import * as React from "react";
import { Building2, Heart, Users } from "lucide-react";
import { useInView } from "framer-motion";
import { Badge } from "@/components/ui/Badge";
import { PawIcon, PetHomeIcon } from "@/components/ui/AnimalIcons";
import { useScrollCapabilities } from "@/components/scroll/useScrollCapabilities";
import { az, formatAzNumber } from "@/lib/i18n";

function AnimatedCounter({
  target,
  suffix,
  active,
  reducedMotion,
}: {
  target: number;
  suffix: string;
  active: boolean;
  reducedMotion: boolean;
}) {
  const [display, setDisplay] = React.useState(reducedMotion ? target : 0);

  React.useEffect(() => {
    if (reducedMotion) {
      setDisplay(target);
      return;
    }
    if (!active) return;

    let frameId = 0;
    const duration = 900;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        frameId = window.requestAnimationFrame(step);
      }
    };

    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, [active, target, reducedMotion]);

  return (
    <span className="font-heading text-4xl font-bold text-[var(--primary)] sm:text-5xl">
      {formatAzNumber(display)}
      {suffix}
    </span>
  );
}

export function StatsCounterScene() {
  const ref = React.useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const { prefersReducedMotion } = useScrollCapabilities();

  const iconList = [
    <PetHomeIcon key="adopted" size={26} />,
    <PawIcon key="active" size={26} />,
    <Building2 key="shelters" className="h-6 w-6" aria-hidden="true" />,
    <Users key="volunteers" className="h-6 w-6" aria-hidden="true" />,
  ];

  return (
    <section ref={ref} className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-12 shadow-[var(--shadow-soft)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <Badge status="available">{az.home.stats.badge}</Badge>
              <h2 className="font-heading text-3xl font-bold text-[var(--text)] sm:text-4xl">
                {az.home.stats.title}
              </h2>
            </div>
            <Badge status="demo">{az.home.stats.demoNotice}</Badge>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {az.home.stats.items.map((item, idx) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-[22px] border border-[var(--border)] bg-[var(--bg)] p-6 transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
                    {iconList[idx] ?? <Heart className="h-6 w-6" aria-hidden="true" />}
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                    {az.statuses.demo}
                  </span>
                </div>

                <div className="mt-5">
                  <AnimatedCounter
                    target={item.value}
                    suffix={item.suffix}
                    active={inView}
                    reducedMotion={prefersReducedMotion}
                  />
                  <p className="mt-2 text-sm font-medium text-[var(--text-muted)]">
                    {item.label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
