"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  HeartHandshake,
  Search,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { CatIcon, DogIcon, PawIcon } from "@/components/ui/AnimalIcons";
import { TailProgressBar } from "@/components/scroll/TailProgressBar";
import { PawTrailOverlay } from "@/components/scroll/PawTrailOverlay";
import { HeroParallaxScene } from "@/components/scroll/HeroParallaxScene";
import { RescueTrustScene } from "@/components/scroll/RescueTrustScene";
import { VetCarePinnedScene } from "@/components/scroll/VetCarePinnedScene";
import { HorizontalJourneyScene } from "@/components/scroll/HorizontalJourneyScene";
import { StatsCounterScene } from "@/components/scroll/StatsCounterScene";
import { PeekAnimalCard } from "@/components/scroll/PeekAnimalCard";
import { HomecomingScene } from "@/components/scroll/HomecomingScene";
import { az } from "@/lib/i18n";
import type {
  AnimalSummary,
  HomeCategorySummary,
  SuccessStorySummary,
} from "@/types/animal";

interface HomeExperienceProps {
  categories: HomeCategorySummary[];
  urgentAnimals: AnimalSummary[];
  recentAnimals: AnimalSummary[];
  stories: SuccessStorySummary[];
}

export function HomeExperience({
  categories,
  urgentAnimals,
  recentAnimals,
  stories,
}: HomeExperienceProps) {
  const [favoritePromptAnimal, setFavoritePromptAnimal] =
    React.useState<AnimalSummary | null>(null);

  const categoryIcons: Record<HomeCategorySummary["id"], React.ReactNode> = {
    dog: <DogIcon size={28} />,
    cat: <CatIcon size={28} />,
    other: <PawIcon size={28} />,
    lostFound: <Search className="h-7 w-7" aria-hidden="true" />,
  };

  return (
    <div className="relative">
      {/* S7: Pişik/it quyruğu proqres xətti */}
      <TailProgressBar />

      {/* S2: Səhifə boyu pəncə izi yolu */}
      <PawTrailOverlay />

      <div className="relative z-10">
        {/* S1: Hero parallaks */}
        <HeroParallaxScene />

        {/* Kateqoriyalar */}
        <section className="py-10 sm:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-2">
              <Badge status="available">{az.home.categories.badge}</Badge>
              <h2 className="font-heading text-3xl font-bold text-[var(--text)] sm:text-4xl">
                {az.home.categories.title}
              </h2>
              <p className="text-base text-[var(--text-muted)]">
                {az.home.categories.subtitle}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((cat) => {
                const copy = az.home.categories.items[cat.id];
                return (
                  <Link
                    key={cat.id}
                    href={cat.href}
                    className="group flex flex-col justify-between rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-soft)] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-[var(--primary)]/50 hover:shadow-[var(--shadow-card-hover)]"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)] transition-transform duration-200 group-hover:scale-105">
                          {categoryIcons[cat.id]}
                        </span>
                        <span className="rounded-full bg-[var(--bg)] border border-[var(--border)] px-3 py-1 text-xs font-semibold text-[var(--text-muted)]">
                          {cat.count} {az.home.categories.listingCountSuffix}
                        </span>
                      </div>
                      <h3 className="mt-5 font-heading text-xl font-bold text-[var(--text)] group-hover:text-[var(--primary)] transition-colors">
                        {copy.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                        {copy.description}
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)]">
                      <span>Kəşf et</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Təcili elanlar (qırmızı nişan + S9 peek kartları) */}
        <section className="py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-2">
                <Badge status="urgent">{az.home.urgent.badge}</Badge>
                <h2 className="font-heading text-3xl font-bold text-[var(--text)] sm:text-4xl">
                  {az.home.urgent.title}
                </h2>
                <p className="max-w-xl text-base text-[var(--text-muted)]">
                  {az.home.urgent.subtitle}
                </p>
              </div>
              <Link
                href="/animals?status=urgent"
                className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2 text-sm font-semibold text-[var(--text)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors sm:self-auto"
              >
                <span>{az.home.urgent.viewAll}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {urgentAnimals.map((animal, idx) => (
                <PeekAnimalCard
                  key={animal.id}
                  animal={animal}
                  index={idx}
                  onFavoriteRequest={setFavoritePromptAnimal}
                />
              ))}
            </div>
          </div>
        </section>

        {/* S3: Xilas və etibar */}
        <RescueTrustScene />

        {/* S4: Baytar və qayğı (Pinned bölmə) */}
        <VetCarePinnedScene />

        {/* Son elanlar (S9 peek kartları) */}
        <section className="py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-2">
                <Badge status="available">{az.home.recent.badge}</Badge>
                <h2 className="font-heading text-3xl font-bold text-[var(--text)] sm:text-4xl">
                  {az.home.recent.title}
                </h2>
                <p className="max-w-xl text-base text-[var(--text-muted)]">
                  {az.home.recent.subtitle}
                </p>
              </div>
              <Link
                href="/animals"
                className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full bg-[var(--primary)] px-5 py-2 text-sm font-semibold text-white dark:text-[#121A16] hover:bg-[var(--primary-hover)] transition-colors sm:self-auto"
              >
                <span>{az.home.recent.viewAll}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recentAnimals.map((animal, idx) => (
                <PeekAnimalCard
                  key={animal.id}
                  animal={animal}
                  index={idx}
                  onFavoriteRequest={setFavoritePromptAnimal}
                />
              ))}
            </div>
          </div>
        </section>

        {/* S5: Sığınacaq -> Müvəqqəti yuva -> Daimi ev (Üfüqi scroll-driven yol) */}
        <HorizontalJourneyScene />

        {/* S6: Statistika (Demo məlumat qeydi ilə) */}
        <StatsCounterScene />

        {/* Uğur hekayələri */}
        <section className="py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-2">
                <Badge status="adopted">{az.home.stories.badge}</Badge>
                <h2 className="font-heading text-3xl font-bold text-[var(--text)] sm:text-4xl">
                  {az.home.stories.title}
                </h2>
                <p className="max-w-xl text-base text-[var(--text-muted)]">
                  {az.home.stories.subtitle}
                </p>
              </div>
              <Link
                href="/stories"
                className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2 text-sm font-semibold text-[var(--text)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors sm:self-auto"
              >
                <span>{az.home.stories.viewAll}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
              {stories.map((story) => (
                <article
                  key={story.id}
                  className="grid grid-cols-1 overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)] sm:grid-cols-12"
                >
                  <div className="relative aspect-[4/3] sm:aspect-auto sm:col-span-5 bg-[var(--primary-soft)]/50">
                    <Image
                      src={story.photoUrl}
                      alt={story.photoAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, 40vw"
                      className="object-cover"
                    />
                    {story.isDemo && (
                      <div className="absolute left-3 top-3">
                        <Badge status="demo">{az.statuses.demo}</Badge>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col justify-between p-6 sm:col-span-7">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-heading text-2xl font-bold text-[var(--text)]">
                          {story.animalName}
                        </h3>
                        <span className="text-xs font-medium text-[var(--text-muted)]">
                          {story.regionName}
                        </span>
                      </div>
                      <blockquote className="mt-3 text-sm italic leading-relaxed text-[var(--text)]">
                        “{story.quote}”
                      </blockquote>
                      <p className="mt-2 text-xs font-semibold text-[var(--primary)]">
                        — {story.familyLabel}
                      </p>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2.5 pt-4 border-t border-[var(--border)]/70 text-xs">
                      <div className="rounded-xl bg-[var(--bg)] p-2.5">
                        <span className="font-bold text-[var(--text-muted)] block">
                          {az.home.stories.beforeLabel}
                        </span>
                        <span className="text-[var(--text)]">{story.beforeNote}</span>
                      </div>
                      <div className="rounded-xl bg-[var(--primary-soft)]/70 p-2.5">
                        <span className="font-bold text-[var(--primary)] block">
                          {az.home.stories.afterLabel}
                        </span>
                        <span className="text-[var(--text)]">{story.afterNote}</span>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* S8: Evə qayıdış (pəncərə işığı yanır + CTA) */}
        <HomecomingScene />

        {/* AI Pet Matching CTA + Könüllü / İanə (Demo) çağırışı */}
        <section className="py-10 sm:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* AI Pet Matching (Demo qayda əsaslı) */}
              <div className="flex flex-col justify-between rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-9 shadow-[var(--shadow-soft)]">
                <div className="space-y-4">
                  <Badge status="demo">{az.home.aiMatch.badge}</Badge>
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
                      <Sparkles className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <h2 className="font-heading text-2xl font-bold text-[var(--text)] sm:text-3xl">
                      {az.home.aiMatch.title}
                    </h2>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
                    {az.home.aiMatch.description}
                  </p>
                </div>
                <div className="mt-6">
                  <Link
                    href="/match"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[var(--primary)] px-6 py-2.5 text-sm font-semibold text-white dark:text-[#121A16] hover:bg-[var(--primary-hover)] transition-colors"
                  >
                    <span>{az.home.aiMatch.cta}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {/* Könüllü / İanə çağırışı (Demo) */}
              <div className="flex flex-col justify-between rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--accent-soft)]/55 dark:bg-[var(--surface)] p-7 sm:p-9 shadow-[var(--shadow-soft)]">
                <div className="space-y-4">
                  <Badge status="demo">{az.home.communityCallout.badge}</Badge>
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)]/25 text-[#9A4E10] dark:text-[var(--accent)]">
                      <HeartHandshake className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <h2 className="font-heading text-2xl font-bold text-[var(--text)] sm:text-3xl">
                      {az.home.communityCallout.title}
                    </h2>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
                    {az.home.communityCallout.description}
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/donate"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-[#222222] hover:bg-[var(--accent-hover)] transition-colors"
                  >
                    <span>{az.home.communityCallout.ctaDonate}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/emergency"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[var(--status-urgent)]/40 bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold text-[var(--status-urgent)] hover:bg-[var(--status-urgent-soft)] transition-colors"
                  >
                    <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                    <span>{az.home.communityCallout.ctaEmergency}</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Sevimlilər üçün giriş təklifi modalı */}
      <Modal
        open={Boolean(favoritePromptAnimal)}
        onClose={() => setFavoritePromptAnimal(null)}
        title={az.home.card.favoriteAuthTitle}
        description={
          favoritePromptAnimal
            ? `${favoritePromptAnimal.name} (${favoritePromptAnimal.regionName})`
            : undefined
        }
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => setFavoritePromptAnimal(null)}
            >
              {az.ui.close}
            </Button>
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--primary)] px-5 py-2 text-sm font-semibold text-[var(--primary)] hover:bg-[var(--primary-soft)]"
            >
              {az.nav.login}
            </Link>
            <Link
              href="/register"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--primary)] px-5 py-2 text-sm font-semibold text-white dark:text-[#121A16] hover:bg-[var(--primary-hover)]"
            >
              {az.nav.register}
            </Link>
          </>
        }
      >
        <p>{az.home.card.favoriteAuthDescription}</p>
      </Modal>
    </div>
  );
}
