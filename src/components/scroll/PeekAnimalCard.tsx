"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, MapPin, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { CatIcon, DogIcon, PawIcon } from "@/components/ui/AnimalIcons";
import { az } from "@/lib/i18n";
import type { AnimalSummary } from "@/types/animal";
import { cn } from "@/lib/cn";

interface PeekAnimalCardProps {
  animal: AnimalSummary;
  onFavoriteRequest: (animal: AnimalSummary) => void;
  isFavorited?: boolean;
  index?: number;
}

export function PeekAnimalCard({
  animal,
  onFavoriteRequest,
  isFavorited = false,
  index = 0,
}: PeekAnimalCardProps) {
  const statusLabel = az.statuses[animal.status];
  const genderLabel =
    animal.gender === "male" ? az.home.card.male : az.home.card.female;

  return (
    <div
      className="relative pt-4 css-scroll-card"
      style={{ animationDelay: `${(index % 3) * 80}ms` }}
    >
      {/* S9 "Peek-a-boo": Kart görünüşə girəndə kiçik heyvan qulaqları yuxarıdan göz qoyur */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 z-0 -translate-x-1/2 css-scroll-peek"
      >
        <svg width="64" height="28" viewBox="0 0 64 28" fill="none">
          {animal.species === "cat" ? (
            <>
              <path d="M12 24 L16 4 L29 18 Z" fill="var(--accent)" />
              <path d="M52 24 L48 4 L35 18 Z" fill="var(--accent)" />
              <ellipse cx="32" cy="24" rx="18" ry="12" fill="var(--accent)" />
              <circle cx="26" cy="21" r="2" fill="#222222" />
              <circle cx="38" cy="21" r="2" fill="#222222" />
            </>
          ) : (
            <>
              <ellipse cx="14" cy="18" rx="7" ry="11" fill="var(--primary)" />
              <ellipse cx="50" cy="18" rx="7" ry="11" fill="var(--primary)" />
              <ellipse cx="32" cy="22" rx="18" ry="13" fill="var(--primary)" />
              <circle cx="26" cy="19" r="2" fill="#FFF8EE" />
              <circle cx="38" cy="19" r="2" fill="#FFF8EE" />
            </>
          )}
        </svg>
      </div>

      <article
        className={cn(
          "group relative z-10 flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]"
        )}
      >
        {/* Foto sahəsi */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--primary-soft)]/50">
          <Image
            src={animal.photoUrl}
            alt={animal.photoAlt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />

          <div className="absolute left-3 right-16 top-3 flex flex-wrap gap-1.5">
            <Badge status={animal.status}>{statusLabel}</Badge>
          </div>

          {animal.isDemo && (
            <div className="absolute bottom-3 left-3">
              <Badge status="demo">{az.statuses.demo}</Badge>
            </div>
          )}

          <button
            type="button"
            onClick={() => onFavoriteRequest(animal)}
            aria-pressed={isFavorited}
            aria-label={`${animal.name} — ${az.home.card.addFavorite}`}
            className={cn(
              "absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--surface)]/92 shadow-sm backdrop-blur-xs transition-transform hover:scale-105 hover:text-[var(--status-urgent)] cursor-pointer",
              isFavorited ? "text-[var(--status-urgent)]" : "text-[var(--text)]"
            )}
          >
            <Heart
              className={cn("h-5 w-5", isFavorited && "fill-current")}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Məlumat sahəsi */}
        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-heading text-xl font-bold text-[var(--text)]">
                {animal.name}
              </h3>
              <p className="text-sm text-[var(--text-muted)]">
                {animal.breed} • {animal.ageLabel} • {genderLabel}
              </p>
            </div>
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
              {animal.species === "dog" ? (
                <DogIcon size={18} />
              ) : animal.species === "cat" ? (
                <CatIcon size={18} />
              ) : (
                <PawIcon size={18} />
              )}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-medium text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
              {animal.regionName}, {animal.districtName}
            </span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck
                className={cn(
                  "h-3.5 w-3.5",
                  animal.vaccinated
                    ? "text-[var(--status-available)]"
                    : "text-[var(--text-muted)]"
                )}
                aria-hidden="true"
              />
              {animal.vaccinated
                ? az.home.card.vaccinated
                : az.home.card.notVaccinated}
            </span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] line-clamp-2">
            {animal.healthSummary}
          </p>

          <div className="mt-5 pt-3 border-t border-[var(--border)]/70">
            <Link
              href={`/animals/${animal.slug}`}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[var(--primary-soft)] px-4 py-2 text-sm font-semibold text-[var(--primary)] transition-colors hover:bg-[var(--primary)] hover:text-white dark:hover:text-[#121A16]"
            >
              {az.home.card.viewDetails}
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
