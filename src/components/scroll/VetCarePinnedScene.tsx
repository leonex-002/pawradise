"use client";

import * as React from "react";
import { Droplets, HeartPulse, ShieldCheck } from "lucide-react";
import { useScroll } from "framer-motion";
import { Badge } from "@/components/ui/Badge";
import { useScrollCapabilities } from "@/components/scroll/useScrollCapabilities";
import { az } from "@/lib/i18n";
import { cn } from "@/lib/cn";

const stepIcons = [Droplets, ShieldCheck, HeartPulse];

export function VetCarePinnedScene() {
  const trackRef = React.useRef<HTMLElement>(null);
  const { prefersReducedMotion } = useScrollCapabilities();
  const [activeStep, setActiveStep] = React.useState(0);
  const [manualOverride, setManualOverride] = React.useState(false);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  React.useEffect(() => {
    if (prefersReducedMotion) return;

    const unsubscribe = scrollYProgress.on("change", (val) => {
      if (manualOverride) return;
      if (val < 0.34) {
        setActiveStep(0);
      } else if (val < 0.68) {
        setActiveStep(1);
      } else {
        setActiveStep(2);
      }
    });

    return () => unsubscribe();
  }, [scrollYProgress, prefersReducedMotion, manualOverride]);

  const handleSelectStep = (idx: number) => {
    setManualOverride(true);
    setActiveStep(idx);
    window.setTimeout(() => setManualOverride(false), 1800);
  };

  const healthPercent = activeStep === 0 ? 38 : activeStep === 1 ? 74 : 100;
  const ecgDashOffset = prefersReducedMotion
    ? 0
    : activeStep === 0
      ? 230
      : activeStep === 1
        ? 110
        : 0;

  return (
    <section
      ref={trackRef}
      aria-label={az.home.careScene.title}
      className={cn(
        "relative py-12 sm:py-16",
        !prefersReducedMotion && "lg:min-h-[185vh]"
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 lg:sticky lg:top-24">
        <div className="rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-10 lg:p-12 shadow-[var(--shadow-soft)]">
          <div className="max-w-2xl space-y-3">
            <Badge status="shelter">{az.home.careScene.stepLabel}</Badge>
            <h2 className="font-heading text-3xl font-bold text-[var(--text)] sm:text-4xl">
              {az.home.careScene.title}
            </h2>
            <p className="text-base text-[var(--text-muted)]">
              {az.home.careScene.subtitle}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* 3 addımlı siyahı (scroll ilə dəyişir, kliklə də seçilir) */}
            <div className="lg:col-span-5 space-y-3">
              {az.home.careScene.steps.map((step, idx) => {
                const Icon = stepIcons[idx] ?? HeartPulse;
                const isActive = activeStep === idx;
                const isPassed = idx < activeStep;

                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => handleSelectStep(idx)}
                    aria-current={isActive ? "step" : undefined}
                    className={cn(
                      "w-full rounded-[20px] border p-4 text-left transition-all duration-200 cursor-pointer",
                      isActive
                        ? "border-[var(--primary)] bg-[var(--primary-soft)]/70 shadow-xs"
                        : "border-[var(--border)] bg-[var(--bg)]/60 hover:border-[var(--primary)]/40"
                    )}
                  >
                    <div className="flex items-start gap-3.5">
                      <span
                        className={cn(
                          "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors",
                          isActive
                            ? "bg-[var(--primary)] text-white dark:text-[#121A16]"
                            : isPassed
                              ? "bg-[var(--primary-soft)] text-[var(--primary)]"
                              : "bg-[var(--surface)] text-[var(--text-muted)] border border-[var(--border)]"
                        )}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="font-heading text-base font-bold text-[var(--text)]">
                          {step.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-[var(--text-muted)]">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}

              {/* Ürək-ritm (ECG) sağlamlıq göstəricisi */}
              <div className="rounded-[20px] border border-[var(--border)] bg-[var(--bg)] p-4">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[var(--text-muted)]">
                    {az.home.careScene.heartbeatLabel}
                  </span>
                  <span className="text-[var(--primary)]">{healthPercent}%</span>
                </div>
                <svg
                  viewBox="0 0 360 44"
                  fill="none"
                  className="mt-2 h-10 w-full"
                  aria-hidden="true"
                >
                  <path
                    d="M4 24 H84 L98 24 L108 8 L120 38 L132 14 L142 24 H216 L228 24 L238 8 L250 38 L262 14 L272 24 H356"
                    stroke="var(--border)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M4 24 H84 L98 24 L108 8 L120 38 L132 14 L142 24 H216 L228 24 L238 8 L250 38 L262 14 L272 24 H356"
                    stroke="var(--primary)"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="410"
                    strokeDashoffset={ecgDashOffset}
                    style={{ transition: "stroke-dashoffset 0.55s ease" }}
                  />
                </svg>
              </div>
            </div>

            {/* İnteraktiv SVG illüstrasiyası: çirkli + sarğı -> peyvənd -> təmiz sağlam tük */}
            <div className="lg:col-span-7">
              <div
                role="img"
                aria-label={az.home.careScene.illustrationAlt}
                className="relative flex aspect-[16/11] items-center justify-center overflow-hidden rounded-[22px] border border-[var(--border)] bg-gradient-to-br from-[var(--bg)] to-[var(--primary-soft)]/50 p-6"
              >
                <svg
                  viewBox="0 0 520 350"
                  fill="none"
                  className="h-full w-full"
                  aria-hidden="true"
                >
                  {/* Arxa yumşaq dairə */}
                  <circle
                    cx="260"
                    cy="176"
                    r="128"
                    fill={activeStep === 2 ? "var(--primary)" : "var(--accent)"}
                    opacity={activeStep === 2 ? 0.14 : 0.11}
                    style={{ transition: "fill 0.4s ease, opacity 0.4s ease" }}
                  />

                  {/* Mərhələ 1: Köpüklər (Yuyunma) */}
                  <g
                    opacity={activeStep === 0 ? 1 : 0}
                    style={{ transition: "opacity 0.45s ease" }}
                  >
                    <circle cx="152" cy="112" r="18" fill="#60A5FA" opacity="0.28" />
                    <circle cx="132" cy="144" r="11" fill="#60A5FA" opacity="0.35" />
                    <circle cx="364" cy="108" r="22" fill="#60A5FA" opacity="0.24" />
                    <circle cx="390" cy="146" r="12" fill="#60A5FA" opacity="0.32" />
                    <circle cx="264" cy="70" r="14" fill="#60A5FA" opacity="0.28" />
                  </g>

                  {/* Mərhələ 2: Baytar xaçı və qoruma qalxanı */}
                  <g
                    opacity={activeStep === 1 ? 1 : 0}
                    style={{ transition: "opacity 0.45s ease" }}
                  >
                    <rect
                      x="348"
                      y="76"
                      width="64"
                      height="64"
                      rx="18"
                      fill="var(--surface)"
                      stroke="var(--primary)"
                      strokeWidth="2.5"
                    />
                    <path
                      d="M380 92 V124 M364 108 H396"
                      stroke="var(--primary)"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Mərhələ 3: Sağlamlıq parıltı ulduzları */}
                  <g
                    opacity={activeStep === 2 ? 1 : 0}
                    style={{ transition: "opacity 0.45s ease" }}
                    fill="var(--accent)"
                  >
                    <path d="M148 92 L152 104 L164 108 L152 112 L148 124 L144 112 L132 108 L144 104 Z" />
                    <path d="M376 84 L380 96 L392 100 L380 104 L376 116 L372 104 L360 100 L372 96 Z" />
                    <path d="M262 48 L265 56 L273 59 L265 62 L262 70 L259 62 L251 59 L259 56 Z" />
                  </g>

                  {/* Heyvan (tükü addım-addım təmizlənir) */}
                  <g>
                    {/* Bədən */}
                    <path
                      d="M196 278 C192 220, 218 184, 260 184 C302 184, 328 220, 324 278 Z"
                      fill={activeStep === 0 ? "#D8B794" : "#F5C28B"}
                      style={{ transition: "fill 0.5s ease" }}
                    />
                    {/* Mərhələ 1-də yüngül küçə ləkələri (sonra itir) */}
                    <g
                      opacity={activeStep === 0 ? 0.6 : 0}
                      style={{ transition: "opacity 0.45s ease" }}
                      fill="#8B6F52"
                    >
                      <ellipse cx="232" cy="242" rx="14" ry="8" />
                      <ellipse cx="288" cy="252" rx="11" ry="7" />
                    </g>
                    {/* Baş */}
                    <circle
                      cx="260"
                      cy="148"
                      r="44"
                      fill={activeStep === 0 ? "#DFC1A0" : "#F7C997"}
                      style={{ transition: "fill 0.5s ease" }}
                    />
                    {/* Qulaqlar */}
                    <path
                      d="M220 132 C200 144, 198 176, 214 182 C226 184, 232 166, 230 144 Z"
                      fill="#C6864F"
                    />
                    <path
                      d="M300 132 C320 144, 322 176, 306 182 C294 184, 288 166, 290 144 Z"
                      fill="#C6864F"
                    />
                    {/* Gözlər: Mərhələ 2-də şən gülüş */}
                    {activeStep === 2 ? (
                      <>
                        <path
                          d="M238 144 Q244 136 250 144"
                          stroke="#222222"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                        />
                        <path
                          d="M270 144 Q276 136 282 144"
                          stroke="#222222"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                        />
                      </>
                    ) : (
                      <>
                        <circle cx="244" cy="144" r="4.2" fill="#222222" />
                        <circle cx="276" cy="144" r="4.2" fill="#222222" />
                      </>
                    )}
                    {/* Burun və təbəssüm */}
                    <ellipse cx="260" cy="158" rx="7" ry="5" fill="#222222" />
                    <path
                      d={
                        activeStep === 0
                          ? "M252 170 Q260 173 268 170"
                          : "M248 168 Q260 180 272 168"
                      }
                      stroke="#222222"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />

                    {/* Mərhələ 0 və 1-də pəncə sarğısı (Mərhələ 2-də açılıb yox olur) */}
                    <g
                      opacity={activeStep < 2 ? 1 : 0}
                      transform={activeStep === 1 ? "translate(6, -6) rotate(8 232 256)" : undefined}
                      style={{ transition: "opacity 0.45s ease, transform 0.45s ease" }}
                    >
                      <rect
                        x="212"
                        y="248"
                        width="38"
                        height="20"
                        rx="8"
                        fill="#FFFFFF"
                        stroke="#245C46"
                        strokeWidth="2"
                      />
                      <line x1="224" y1="248" x2="224" y2="268" stroke="#DDEFE4" strokeWidth="2" />
                      <line x1="238" y1="248" x2="238" y2="268" stroke="#DDEFE4" strokeWidth="2" />
                    </g>

                    {/* Mərhələ 2-də yaşıl sağlamlıq boyunbağısı */}
                    <path
                      d="M226 190 Q260 206 294 190"
                      stroke="var(--primary)"
                      strokeWidth="9"
                      strokeLinecap="round"
                      opacity={activeStep === 2 ? 1 : 0}
                      style={{ transition: "opacity 0.45s ease" }}
                    />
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
