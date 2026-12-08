"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { MoveHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatAzDate } from "@/lib/i18n";
import type { SuccessStorySummary } from "@/types/animal";

export function BeforeAfterStoryCard({ story }: { story: SuccessStorySummary }) {
  const [reveal, setReveal] = React.useState(52);

  return (
    <article className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)]">
      {/* Öncə / Sonra interaktiv reveal slider (Bölmə 2A.3 & 12) */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--primary-soft)]/40 select-none">
        {/* Sonra (tam alt qat) */}
        <Image
          src={story.afterPhotoUrl}
          alt={`${story.animalName} — yeni evində (sonra)`}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />

        {/* Öncə (clip-path ilə kəsilən üst qat) */}
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - reveal}% 0 0)` }}
        >
          <Image
            src={story.beforePhotoUrl}
            alt={`${story.animalName} — xilas anı (öncə)`}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover grayscale-[25%]"
          />
        </div>

        {/* Bölücü xətt */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-md"
          style={{ left: `${reveal}%` }}
        >
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[var(--primary)] shadow-md">
            <MoveHorizontal className="h-5 w-5" />
          </span>
        </div>

        {/* Etiketlər */}
        <span className="absolute left-3 top-3 rounded-full bg-black/65 px-3 py-1 text-xs font-semibold text-white">
          Öncə
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-[var(--primary)] px-3 py-1 text-xs font-semibold text-white dark:text-[#121A16]">
          Sonra
        </span>

        {/* Klaviatura və toxunma dostu gizli range kontrolu */}
        <input
          type="range"
          min={5}
          max={95}
          value={reveal}
          onChange={(e) => setReveal(Number(e.target.value))}
          aria-label={`${story.animalName} öncə və sonra müqayisəsi`}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>

      <div className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-2xl font-bold text-[var(--text)]">
              {story.animalName}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              {story.regionName} • {formatAzDate(story.adoptedDate)}
            </p>
          </div>
          <div className="flex gap-1.5">
            <Badge status="adopted">Evdə</Badge>
            <Badge status="demo">DEMO</Badge>
          </div>
        </div>

        <blockquote className="text-sm italic leading-relaxed text-[var(--text)]">
          “{story.quote}”
        </blockquote>
        <p className="text-xs font-semibold text-[var(--primary)]">
          — {story.familyLabel} (ailənin razılığı ilə paylaşılıb)
        </p>

        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[var(--border)] text-xs">
          <div className="rounded-xl bg-[var(--bg)] p-3">
            <span className="font-bold text-[var(--text-muted)] block">Öncə</span>
            <span className="text-[var(--text)]">{story.beforeNote}</span>
          </div>
          <div className="rounded-xl bg-[var(--primary-soft)]/70 p-3">
            <span className="font-bold text-[var(--primary)] block">Sonra</span>
            <span className="text-[var(--text)]">{story.afterNote}</span>
          </div>
        </div>

        {story.animalSlug && (
          <Link
            href={`/animals/${story.animalSlug}`}
            className="inline-block text-xs font-semibold text-[var(--primary)] hover:underline"
          >
            Əlaqəli elan profilinə bax →
          </Link>
        )}
      </div>
    </article>
  );
}
