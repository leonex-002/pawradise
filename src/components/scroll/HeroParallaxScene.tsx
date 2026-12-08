"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowDown, Compass, Heart, PlusCircle } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Badge } from "@/components/ui/Badge";
import { useScrollCapabilities } from "@/components/scroll/useScrollCapabilities";
import { az } from "@/lib/i18n";

export function HeroParallaxScene() {
  const sectionRef = React.useRef<HTMLElement>(null);
  const { supportsCssScrollTimeline, prefersReducedMotion } =
    useScrollCapabilities();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], [0, 32]);
  const headY = useTransform(scrollYProgress, [0, 0.7], [0, -14]);
  const headRotate = useTransform(scrollYProgress, [0, 0.7], [0, -3.5]);
  const leavesY = useTransform(scrollYProgress, [0, 1], [0, -28]);

  const useFallback = !supportsCssScrollTimeline && !prefersReducedMotion;

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden pt-8 pb-16 sm:pt-12 sm:pb-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10 lg:p-14 shadow-[var(--shadow-soft)]">
          {/* Yumşaq atmosfer parıltısı */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[var(--primary-soft)]/70 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-[var(--accent-soft)]/75 blur-3xl"
          />

          <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Kritik SSR mətn və CTA (LCP elementi) */}
            <div className="lg:col-span-6 space-y-6">
              <Badge status="available">{az.hero.badge}</Badge>

              <h1 className="font-heading text-4xl font-bold leading-[1.12] text-[var(--text)] sm:text-5xl lg:text-[54px]">
                {az.hero.title}
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
                {az.hero.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/animals"
                  className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-[var(--primary)] px-7 py-3 text-base font-semibold text-white dark:text-[#121A16] shadow-[var(--shadow-soft)] hover:bg-[var(--primary-hover)] transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <Heart className="h-5 w-5" aria-hidden="true" />
                  <span>{az.hero.ctaAdopt}</span>
                </Link>

                <Link
                  href="/post-listing"
                  className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-[var(--accent)] px-7 py-3 text-base font-semibold text-[#222222] shadow-[var(--shadow-soft)] hover:bg-[var(--accent-hover)] transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <PlusCircle className="h-5 w-5" aria-hidden="true" />
                  <span>{az.hero.ctaPost}</span>
                </Link>

                <Link
                  href="/map"
                  className="inline-flex min-h-[50px] items-center gap-2 rounded-full border-2 border-[var(--primary)] px-6 py-3 text-base font-semibold text-[var(--primary)] hover:bg-[var(--primary-soft)] transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <Compass className="h-5 w-5" aria-hidden="true" />
                  <span>{az.hero.ctaMap}</span>
                </Link>
              </div>

              <div className="flex items-center gap-2.5 pt-2 text-xs font-medium text-[var(--text-muted)]">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span>{az.hero.scrollHint}</span>
              </div>
            </div>

            {/* S1 Çoxqatlı Parallaks İllüstrasiyası: Yağışlı axşam küçəsi + başını qaldıran it və pişik + yarpaqlar */}
            <div className="lg:col-span-6">
              <div
                role="img"
                aria-label={az.hero.illustrationAlt}
                className="relative aspect-[5/4] w-full overflow-hidden rounded-[24px] border border-[var(--border)] bg-gradient-to-b from-[#1E3B33] via-[#274B40] to-[#1A2F28] shadow-[var(--shadow-soft)]"
              >
                {/* QAT 1: Arxa fon — yağışlı küçə silueti və isti fənər işığı */}
                <motion.div
                  style={useFallback ? { y: bgY } : undefined}
                  className={
                    useFallback
                      ? "absolute inset-0"
                      : "absolute inset-0 css-scroll-hero-bg"
                  }
                >
                  <svg
                    viewBox="0 0 560 448"
                    fill="none"
                    className="h-full w-full"
                    aria-hidden="true"
                  >
                    <defs>
                      <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#F4A261" stopOpacity="0.65" />
                        <stop offset="100%" stopColor="#F4A261" stopOpacity="0" />
                      </radialGradient>
                    </defs>
                    {/* Şəhər / köhnə küçə silueti */}
                    <path
                      d="M0 320 L0 190 L55 190 L55 155 L118 155 L118 220 L180 220 L180 140 L265 140 L265 205 L345 205 L345 168 L430 168 L430 215 L560 215 L560 320 Z"
                      fill="#162A23"
                      opacity="0.72"
                    />
                    {/* Pəncərələr (uzaq isti işıqlar) */}
                    <rect x="74" y="178" width="16" height="22" rx="3" fill="#F4A261" opacity="0.45" />
                    <rect x="206" y="162" width="18" height="24" rx="3" fill="#FFF8EE" opacity="0.32" />
                    <rect x="234" y="162" width="18" height="24" rx="3" fill="#F4A261" opacity="0.55" />
                    <rect x="372" y="190" width="16" height="20" rx="3" fill="#F4A261" opacity="0.4" />
                    {/* Küçə fənəri */}
                    <rect x="448" y="112" width="6" height="218" rx="3" fill="#10211B" />
                    <path d="M451 118 Q432 104 416 116" stroke="#10211B" strokeWidth="5" strokeLinecap="round" />
                    <circle cx="414" cy="126" r="68" fill="url(#lampGlow)" />
                    <circle cx="414" cy="124" r="10" fill="#FFF4DC" />
                    {/* Zərif yağış damcıları */}
                    <g stroke="#DDEFE4" strokeWidth="1.4" strokeLinecap="round" opacity="0.28">
                      <line x1="70" y1="44" x2="60" y2="76" />
                      <line x1="145" y1="30" x2="135" y2="62" />
                      <line x1="230" y1="54" x2="220" y2="86" />
                      <line x1="312" y1="36" x2="302" y2="68" />
                      <line x1="395" y1="62" x2="385" y2="94" />
                      <line x1="490" y1="48" x2="480" y2="80" />
                      <line x1="115" y1="110" x2="105" y2="142" />
                      <line x1="286" y1="108" x2="276" y2="140" />
                    </g>
                    {/* Küçə səki xətti */}
                    <rect x="0" y="318" width="560" height="130" fill="#13241E" />
                    <ellipse cx="280" cy="368" rx="185" ry="26" fill="#245C46" opacity="0.35" />
                  </svg>
                </motion.div>

                {/* QAT 2: Orta qat — tək oturan it və yanında pişik (scroll-da başını yavaşca qaldırır) */}
                <div className="absolute inset-0 flex items-end justify-center pb-6">
                  <svg
                    viewBox="0 0 380 280"
                    fill="none"
                    className="h-[74%] w-auto max-w-[90%]"
                    aria-hidden="true"
                  >
                    {/* İtin bədəni */}
                    <path
                      d="M118 242 C110 198, 128 158, 165 148 C196 140, 212 162, 216 196 L218 242 Z"
                      fill="#FFF8EE"
                    />
                    {/* İtin quyruğu */}
                    <path
                      d="M122 222 C96 226, 86 206, 94 190"
                      stroke="#FFF8EE"
                      strokeWidth="12"
                      strokeLinecap="round"
                    />
                    {/* İtin ön ayaqları */}
                    <rect x="176" y="188" width="15" height="54" rx="7.5" fill="#F0E4D2" />
                    <rect x="196" y="192" width="15" height="50" rx="7.5" fill="#FFF8EE" />
                    {/* İtin başı (scroll-da yuxarı qalxır!) */}
                    <motion.g
                      style={
                        useFallback
                          ? { y: headY, rotate: headRotate, transformOrigin: "178px 138px" }
                          : undefined
                      }
                      className={useFallback ? undefined : "css-scroll-hero-head"}
                    >
                      <ellipse cx="182" cy="116" rx="34" ry="29" fill="#FFF8EE" />
                      {/* Qulaq */}
                      <path
                        d="M154 106 C138 118, 138 148, 154 150 C164 150, 168 134, 166 116 Z"
                        fill="#E8D7C0"
                      />
                      {/* Burun və ağız */}
                      <ellipse cx="212" cy="118" rx="14" ry="11" fill="#FFF8EE" />
                      <circle cx="222" cy="114" r="4.2" fill="#222222" />
                      {/* Ümidli göz */}
                      <circle cx="192" cy="110" r="3.8" fill="#222222" />
                      <circle cx="193.5" cy="108.5" r="1.3" fill="#FFFFFF" />
                      {/* Narıncı şarf / ümid işarəsi */}
                      <path
                        d="M158 142 Q184 154 206 142"
                        stroke="#F4A261"
                        strokeWidth="8"
                        strokeLinecap="round"
                      />
                    </motion.g>

                    {/* Yanında oturan kiçik narıncı pişik */}
                    <g transform="translate(226, 152)">
                      <path
                        d="M20 90 C14 64, 24 42, 46 42 C66 42, 76 62, 74 90 Z"
                        fill="#F4A261"
                      />
                      <path
                        d="M68 82 C88 84, 96 66, 86 52"
                        stroke="#F4A261"
                        strokeWidth="8"
                        strokeLinecap="round"
                      />
                      <circle cx="46" cy="34" r="20" fill="#F4A261" />
                      <path d="M28 24 L31 6 L44 18 Z" fill="#F4A261" />
                      <path d="M64 24 L61 6 L48 18 Z" fill="#F4A261" />
                      <circle cx="40" cy="33" r="2.6" fill="#222222" />
                      <circle cx="52" cy="33" r="2.6" fill="#222222" />
                      <circle cx="46" cy="38" r="2" fill="#222222" />
                    </g>
                  </svg>
                </div>

                {/* QAT 3: Ön plan — yarpaqlar (yalnız masaüstündə parallaks, mobildə sadələşdirilib) */}
                <motion.div
                  style={useFallback ? { y: leavesY } : undefined}
                  className={
                    useFallback
                      ? "pointer-events-none absolute inset-0 hidden md:block"
                      : "pointer-events-none absolute inset-0 hidden md:block css-scroll-hero-leaves"
                  }
                >
                  <svg
                    viewBox="0 0 560 448"
                    fill="none"
                    className="h-full w-full"
                    aria-hidden="true"
                  >
                    <path
                      d="M34 390 C44 374, 64 374, 72 388 C58 398, 42 398, 34 390 Z"
                      fill="#F4A261"
                      opacity="0.85"
                    />
                    <path
                      d="M474 374 C488 358, 512 362, 518 378 C502 386, 484 384, 474 374 Z"
                      fill="#6FCF97"
                      opacity="0.7"
                    />
                    <path
                      d="M48 92 C60 80, 76 82, 82 94 C68 102, 54 100, 48 92 Z"
                      fill="#DDEFE4"
                      opacity="0.55"
                    />
                    <path
                      d="M492 146 C504 134, 520 138, 524 150 C512 158, 498 156, 492 146 Z"
                      fill="#F4A261"
                      opacity="0.72"
                    />
                  </svg>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
