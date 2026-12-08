"use client";

import * as React from "react";
import { CheckCircle2 } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Badge } from "@/components/ui/Badge";
import { useScrollCapabilities } from "@/components/scroll/useScrollCapabilities";
import { az } from "@/lib/i18n";

export function RescueTrustScene() {
  const containerRef = React.useRef<HTMLElement>(null);
  const { supportsCssScrollTimeline, prefersReducedMotion } =
    useScrollCapabilities();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "center center"],
  });

  const handX = useTransform(scrollYProgress, [0, 1], [-44, 0]);
  const petX = useTransform(scrollYProgress, [0, 1], [36, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [0.45, 1]);

  const useFallback = !supportsCssScrollTimeline && !prefersReducedMotion;

  return (
    <section ref={containerRef} className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-12 shadow-[var(--shadow-soft)] lg:grid-cols-12">
          {/* S3 İllüstrasiya: Uzanan əl + güvənlə yaxınlaşan heyvan */}
          <div className="lg:col-span-6">
            <div
              role="img"
              aria-label={az.home.rescueScene.illustrationAlt}
              className="relative flex aspect-[16/11] items-center justify-center overflow-hidden rounded-[22px] bg-[var(--primary-soft)]/55 border border-[var(--border)] p-4"
            >
              <svg
                viewBox="0 0 520 340"
                fill="none"
                className="h-full w-full"
                aria-hidden="true"
              >
                {/* İsti günəş dairəsi */}
                <circle cx="260" cy="160" r="108" fill="var(--accent)" opacity="0.16" />
                <ellipse cx="260" cy="278" rx="190" ry="22" fill="var(--primary)" opacity="0.12" />

                {/* Uzanan qayğıkeş əl silueti (soldan yaxınlaşır) */}
                <motion.g
                  style={useFallback ? { x: handX, opacity } : undefined}
                  className={useFallback ? undefined : "css-scroll-rescue-hand"}
                >
                  <path
                    d="M22 184 L132 178 C154 176, 174 166, 198 164 C210 163, 218 172, 212 180 C205 189, 184 195, 166 198 L206 200 C216 201, 218 212, 206 216 L154 220 C128 223, 98 222, 22 224 Z"
                    fill="var(--primary)"
                  />
                  {/* Kiçik etibar ürəyi */}
                  <path
                    d="M238 148 C238 140, 248 136, 254 143 C260 136, 270 140, 270 148 C270 158, 254 168, 254 168 C254 168, 238 158, 238 148 Z"
                    fill="var(--accent)"
                  />
                </motion.g>

                {/* Geri çəkilmədən yaxınlaşan bala it (sağdan yaxınlaşır) */}
                <motion.g
                  style={useFallback ? { x: petX, opacity } : undefined}
                  className={useFallback ? undefined : "css-scroll-rescue-pet"}
                >
                  {/* Bədən */}
                  <path
                    d="M312 266 C310 218, 336 184, 376 186 C412 188, 434 218, 436 266 Z"
                    fill="#F4A261"
                  />
                  {/* Quyruq */}
                  <path
                    d="M430 232 C456 220, 464 198, 452 182"
                    stroke="#F4A261"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  {/* Baş */}
                  <circle cx="332" cy="166" r="30" fill="#F4A261" />
                  <ellipse cx="302" cy="172" rx="15" ry="11" fill="#F4A261" />
                  <circle cx="290" cy="168" r="4" fill="#222222" />
                  {/* Qulaq */}
                  <path
                    d="M348 152 C366 164, 368 190, 352 194 C340 194, 338 176, 342 158 Z"
                    fill="#D97724"
                  />
                  {/* Sakit gülümsəyən göz */}
                  <path
                    d="M318 160 Q324 154 330 160"
                    stroke="#222222"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  {/* Ön pəncə uzadılır */}
                  <path
                    d="M318 228 L278 214"
                    stroke="#F4A261"
                    strokeWidth="14"
                    strokeLinecap="round"
                  />
                </motion.g>
              </svg>
            </div>
          </div>

          {/* Mətn */}
          <div className="lg:col-span-6 space-y-5">
            <Badge status="available">{az.home.rescueScene.stepLabel}</Badge>
            <h2 className="font-heading text-3xl font-bold text-[var(--text)] sm:text-4xl">
              {az.home.rescueScene.title}
            </h2>
            <p className="text-base leading-relaxed text-[var(--text-muted)]">
              {az.home.rescueScene.description}
            </p>
            <ul className="space-y-3 pt-2">
              {az.home.rescueScene.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm font-medium text-[var(--text)]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-[var(--primary)]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
