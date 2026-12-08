"use client";

import * as React from "react";
import Link from "next/link";
import { Compass, Heart } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Badge } from "@/components/ui/Badge";
import { useScrollCapabilities } from "@/components/scroll/useScrollCapabilities";
import { az } from "@/lib/i18n";

export function HomecomingScene() {
  const sectionRef = React.useRef<HTMLElement>(null);
  const { supportsCssScrollTimeline, prefersReducedMotion } =
    useScrollCapabilities();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "center center"],
  });

  const glowOpacity = useTransform(scrollYProgress, [0.3, 0.95], [0.15, 1]);
  const glowScale = useTransform(scrollYProgress, [0.3, 0.95], [0.94, 1]);
  const useFallback = !supportsCssScrollTimeline && !prefersReducedMotion;

  return (
    <section ref={sectionRef} className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[28px] border border-[var(--border)] bg-gradient-to-br from-[#1C4636] via-[#245C46] to-[#1A3F31] p-7 sm:p-12 text-[#FFF8EE] shadow-[var(--shadow-card-hover)]">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Mətn və Yekun CTA */}
            <div className="lg:col-span-6 space-y-5">
              <Badge
                status="demo"
                className="bg-white/15 text-[#FFF8EE] border-white/25"
              >
                {az.home.homecomingScene.stepLabel}
              </Badge>
              <h2 className="font-heading text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-[42px]">
                {az.home.homecomingScene.title}
              </h2>
              <p className="text-base leading-relaxed text-[#DDEFE4]">
                {az.home.homecomingScene.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/animals"
                  className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-[var(--accent)] px-7 py-3 text-base font-semibold text-[#222222] shadow-md transition-transform hover:-translate-y-0.5 hover:bg-[var(--accent-hover)]"
                >
                  <Heart className="h-5 w-5" aria-hidden="true" />
                  <span>{az.home.homecomingScene.ctaAdopt}</span>
                </Link>
                <Link
                  href="/map"
                  className="inline-flex min-h-[50px] items-center gap-2 rounded-full border-2 border-white/60 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-white/12"
                >
                  <Compass className="h-5 w-5" aria-hidden="true" />
                  <span>{az.home.homecomingScene.ctaMap}</span>
                </Link>
              </div>
            </div>

            {/* S8 Ev pəncərəsi: Scroll-un son 20%-ində isti pəncərə işığı yanır, pəncə izləri qapıda bitir */}
            <div className="lg:col-span-6">
              <div
                role="img"
                aria-label={az.home.homecomingScene.illustrationAlt}
                className="relative aspect-[5/4] w-full overflow-hidden rounded-[22px] bg-[#132922] border border-white/15 p-4"
              >
                <svg
                  viewBox="0 0 520 410"
                  fill="none"
                  className="h-full w-full"
                  aria-hidden="true"
                >
                  <defs>
                    <radialGradient id="homeWindowWarmth" cx="50%" cy="50%" r="55%">
                      <stop offset="0%" stopColor="#FFE4A0" stopOpacity="0.95" />
                      <stop offset="55%" stopColor="#F4A261" stopOpacity="0.5" />
                      <stop offset="100%" stopColor="#F4A261" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* İsti işıq haləsi (scroll-la yanır) */}
                  <motion.g
                    style={
                      useFallback
                        ? {
                            opacity: glowOpacity,
                            scale: glowScale,
                            transformOrigin: "260px 185px",
                          }
                        : undefined
                    }
                    className={useFallback ? undefined : "css-scroll-window-glow"}
                  >
                    <circle cx="260" cy="185" r="165" fill="url(#homeWindowWarmth)" />
                  </motion.g>

                  {/* Evin damı və divarları */}
                  <path
                    d="M78 170 L260 54 L442 170 Z"
                    fill="#F4A261"
                  />
                  <rect x="366" y="76" width="32" height="58" rx="6" fill="#E58C44" />
                  <rect
                    x="108"
                    y="166"
                    width="304"
                    height="190"
                    rx="14"
                    fill="#FFF8EE"
                  />

                  {/* İşıqlı geniş pəncərə */}
                  <rect
                    x="148"
                    y="194"
                    width="148"
                    height="112"
                    rx="14"
                    fill="#245C46"
                  />
                  <motion.rect
                    x="156"
                    y="202"
                    width="132"
                    height="96"
                    rx="10"
                    fill="#FFE8B0"
                    style={
                      useFallback ? { opacity: glowOpacity } : undefined
                    }
                    className={useFallback ? undefined : "css-scroll-window-glow"}
                  />

                  {/* Pəncərədə xoşbəxt oturan it və pişik */}
                  <g>
                    {/* İt */}
                    <circle cx="202" cy="252" r="22" fill="#245C46" />
                    <path d="M182 244 C172 252, 172 268, 182 272 Z" fill="#183D2F" />
                    <circle cx="218" cy="255" r="9" fill="#245C46" />
                    <path
                      d="M196 248 Q201 243 206 248"
                      stroke="#FFF8EE"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    <rect x="184" y="272" width="36" height="26" rx="10" fill="#245C46" />

                    {/* Pişik */}
                    <circle cx="250" cy="264" r="16" fill="#E76F51" />
                    <path d="M236 254 L238 240 L248 250 Z" fill="#E76F51" />
                    <path d="M264 254 L262 240 L252 250 Z" fill="#E76F51" />
                    <rect x="236" y="278" width="28" height="20" rx="8" fill="#E76F51" />
                    <path
                      d="M244 263 Q247 259 250 263 M253 263 Q256 259 259 263"
                      stroke="#222222"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Pəncərə çərçivəsi */}
                  <line x1="222" y1="194" x2="222" y2="306" stroke="#245C46" strokeWidth="5" />
                  <line x1="148" y1="298" x2="296" y2="298" stroke="#245C46" strokeWidth="8" strokeLinecap="round" />

                  {/* Ev qapısı */}
                  <rect x="322" y="232" width="62" height="124" rx="10" fill="#245C46" />
                  <circle cx="372" cy="296" r="4.5" fill="#F4A261" />

                  {/* Qapıda bitən pəncə izləri */}
                  <g fill="#6FCF97" opacity="0.85">
                    <circle cx="255" cy="390" r="4.5" />
                    <circle cx="285" cy="382" r="4.5" />
                    <circle cx="316" cy="374" r="4.5" />
                    <circle cx="348" cy="366" r="5" />
                  </g>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
