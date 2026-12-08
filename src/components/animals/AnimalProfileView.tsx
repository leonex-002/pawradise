"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Flag,
  Heart,
  Lock,
  MapPin,
  MessageCircle,
  Share2,
  ShieldCheck,
  Syringe,
  ZoomIn,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { PeekAnimalCard } from "@/components/scroll/PeekAnimalCard";
import { az, formatAzDate } from "@/lib/i18n";
import type { AnimalProfile, AnimalSummary, CharacterTrait } from "@/types/animal";
import { cn } from "@/lib/cn";

const traitLabels: Record<CharacterTrait, string> = {
  kids_friendly: "Uşaqlarla yaxşıdır",
  pets_friendly: "Digər heyvanlarla yaxşıdır",
  alone_ok: "Tək qalmağa dözür",
  energetic: "Enerjilidir",
  calm: "Sakitdir",
  trained: "Təlim görüb",
};

const roleLabels: Record<AnimalProfile["owner"]["role"], string> = {
  individual: "Fərdi xilasedici",
  shelter: "Sığınacaq",
  clinic: "Baytarlıq klinikası",
};

interface AnimalProfileViewProps {
  animal: AnimalProfile;
  similarAnimals: AnimalProfile[];
}

export function AnimalProfileView({
  animal,
  similarAnimals,
}: AnimalProfileViewProps) {
  const { showToast } = useToast();
  const [activePhotoIndex, setActivePhotoIndex] = React.useState(0);
  const [lightboxOpen, setLightboxOpen] = React.useState(false);
  const [adoptModalOpen, setAdoptModalOpen] = React.useState(false);
  const [reportModalOpen, setReportModalOpen] = React.useState(false);
  const [contactModalOpen, setContactModalOpen] = React.useState(false);
  const [alreadyReported, setAlreadyReported] = React.useState(false);
  const [favoritePromptAnimal, setFavoritePromptAnimal] =
    React.useState<AnimalSummary | null>(null);

  // Mock adoption form state (Mərhələ 7-də Supabase-ə qoşulacaq)
  const [adoptForm, setAdoptForm] = React.useState({
    fullName: "",
    phone: "",
    housingType: "apartment",
    ownership: "own",
    landlordPermission: "yes",
    householdCount: "2",
    hasKidsOrPets: "Xeyr",
    aloneHours: "4",
    vetBudgetReady: true,
    experience: "",
    reason: "",
    consent: false,
  });
  const [adoptError, setAdoptError] = React.useState("");

  // Mock report form state
  const [reportReason, setReportReason] = React.useState("fake");
  const [reportNote, setReportNote] = React.useState("");

  const photos = animal.gallery;
  const activePhoto = photos[activePhotoIndex] ?? photos[0]!;

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        setActivePhotoIndex((prev) => (prev + 1) % photos.length);
      } else if (event.key === "ArrowLeft") {
        setActivePhotoIndex((prev) => (prev - 1 + photos.length) % photos.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [photos.length]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${animal.name} — Pawradise`,
          text: `${animal.name} (${animal.regionName}) yeni yuva axtarır!`,
          url: shareUrl,
        });
        return;
      } catch {
        // İstifadəçi paylaşımı ləğv edə bilər
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("Elan linki kopyalandı!", "success");
    } catch {
      showToast("Link kopyalana bilmədi.", "info");
    }
  };

  const handleAdoptionSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!adoptForm.fullName.trim() || !adoptForm.phone.trim() || !adoptForm.reason.trim()) {
      setAdoptError("Zəhmət olmasa ad-soyad, telefon və sahiblənmə səbəbini doldurun.");
      return;
    }
    if (!adoptForm.consent) {
      setAdoptError("Məlumatın elan sahibi ilə paylaşılmasına razılıq verməlisiniz.");
      return;
    }
    setAdoptError("");

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          animalSlug: animal.slug,
          fullName: adoptForm.fullName.trim(),
          contactPhone: adoptForm.phone.trim(),
          housingType: adoptForm.housingType,
          ownershipType: adoptForm.ownership,
          landlordPermission:
            adoptForm.ownership === "rent"
              ? adoptForm.landlordPermission === "yes"
              : null,
          householdCount: Number(adoptForm.householdCount) || 1,
          kidsOrOtherPets: adoptForm.hasKidsOrPets,
          dailyAloneHours: Number(adoptForm.aloneHours) || 0,
          vetBudgetReady: adoptForm.vetBudgetReady,
          experience: adoptForm.experience.trim(),
          reason: adoptForm.reason.trim(),
          consentGiven: true,
        }),
      });

      const payload = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setAdoptError(
          payload.error ??
            "Müraciət göndərilə bilmədi. Zəhmət olmasa hesabınıza daxil olun."
        );
        return;
      }

      setAdoptModalOpen(false);
      showToast(
        `${animal.name} üçün sahiblənmə müraciətiniz göndərildi! Statusu şəxsi kabinetinizdən izləyə bilərsiniz.`,
        "success"
      );
    } catch {
      setAdoptError("Şəbəkə xətası baş verdi. Zəhmət olmasa yenidən yoxlayın.");
    }
  };

  const handleReportSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (alreadyReported) return;

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetType: "animal",
          targetSlug: animal.slug,
          reason: reportReason,
          comment: reportNote.trim(),
        }),
      });
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        showToast(
          payload.error ?? "Şikayət göndərmək üçün hesabınıza daxil olun.",
          "error"
        );
        return;
      }
      setAlreadyReported(true);
      setReportModalOpen(false);
      showToast("Şikayətiniz qeydə alındı. Təşəkkür edirik.", "info");
    } catch {
      showToast("Şikayət göndərilə bilmədi.", "error");
    }
  };

  const healthMetrics = [
    { label: "Peyvəndlər", ok: animal.health.vaccinated },
    { label: "Sterilizasiya", ok: animal.health.sterilized },
    { label: "Mikroçip", ok: animal.health.microchipped },
    { label: "Parazit müalicəsi", ok: animal.health.parasiteTreated },
  ];

  const shareText = encodeURIComponent(
    `${animal.name} (${animal.regionName}) Pawradise-da yeni yuva axtarır!`
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-12">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/animals"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--text)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Bütün heyvanlara qayıt</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="soft"
            size="sm"
            onClick={handleShare}
            leftIcon={<Share2 className="h-4 w-4" aria-hidden="true" />}
          >
            Paylaş
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={alreadyReported}
            onClick={() => setReportModalOpen(true)}
            leftIcon={<Flag className="h-4 w-4" aria-hidden="true" />}
          >
            {alreadyReported ? "Şikayət göndərildi" : "Şikayət et"}
          </Button>
        </div>
      </div>

      {/* Üst 2 sütun: Qalereya + Əsas məlumat & CTA */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Fotoqalereya */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[26px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)]">
            <Image
              src={activePhoto.url}
              alt={activePhoto.alt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              <Badge status={animal.status}>{az.statuses[animal.status]}</Badge>
              {animal.isDemo && <Badge status="demo">{az.statuses.demo}</Badge>}
            </div>

            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Şəkli böyüt"
              className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--surface)]/90 text-[var(--text)] shadow-sm backdrop-blur-xs hover:scale-105 cursor-pointer"
            >
              <ZoomIn className="h-5 w-5" aria-hidden="true" />
            </button>

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIndex(
                      (prev) => (prev - 1 + photos.length) % photos.length
                    )
                  }
                  aria-label="Əvvəlki şəkil"
                  className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--surface)]/90 text-[var(--text)] shadow-sm cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIndex((prev) => (prev + 1) % photos.length)
                  }
                  aria-label="Növbəti şəkil"
                  className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--surface)]/90 text-[var(--text)] shadow-sm cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          {/* Miniatürlər */}
          <div className="flex gap-3">
            {photos.map((photo, idx) => (
              <button
                key={`${photo.url}-${idx}`}
                type="button"
                onClick={() => setActivePhotoIndex(idx)}
                aria-label={`Şəkil ${idx + 1}`}
                className={cn(
                  "relative h-20 w-28 overflow-hidden rounded-2xl border-2 transition-all cursor-pointer",
                  idx === activePhotoIndex
                    ? "border-[var(--primary)] ring-2 ring-[var(--primary)]/30"
                    : "border-[var(--border)] opacity-75 hover:opacity-100"
                )}
              >
                <Image
                  src={photo.url}
                  alt={photo.alt}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Sağ məlumat kartı */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-[26px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7 shadow-[var(--shadow-soft)] space-y-5">
            <div>
              <h1 className="font-heading text-3xl font-bold text-[var(--text)] sm:text-4xl">
                {animal.name}
              </h1>
              <p className="mt-1 text-base text-[var(--text-muted)]">
                {animal.breed} • {animal.ageLabel} •{" "}
                {animal.gender === "male" ? "Erkək" : "Dişi"}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl bg-[var(--bg)] p-3.5 border border-[var(--border)]/70">
                <span className="text-xs text-[var(--text-muted)] block">Bölgə</span>
                <span className="font-semibold text-[var(--text)]">
                  {animal.regionName}, {animal.districtName}
                </span>
              </div>
              <div className="rounded-2xl bg-[var(--bg)] p-3.5 border border-[var(--border)]/70">
                <span className="text-xs text-[var(--text-muted)] block">Ölçü</span>
                <span className="font-semibold text-[var(--text)]">
                  {animal.size === "small"
                    ? "Kiçik"
                    : animal.size === "medium"
                      ? "Orta"
                      : "Böyük"}
                </span>
              </div>
            </div>

            {/* Xarakter etiketləri */}
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
                Xarakter xüsusiyyətləri
              </h2>
              <div className="flex flex-wrap gap-2">
                {animal.traits.map((trait) => (
                  <span
                    key={trait}
                    className="rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--primary)]"
                  >
                    {traitLabels[trait]}
                  </span>
                ))}
              </div>
            </div>

            {/* Əsas CTA düymələri */}
            <div className="space-y-2.5 pt-2">
              {animal.status !== "adopted" ? (
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => setAdoptModalOpen(true)}
                  leftIcon={<Heart className="h-5 w-5" aria-hidden="true" />}
                  className="w-full"
                >
                  Sahiblənmə müraciəti göndər
                </Button>
              ) : (
                <div className="rounded-2xl bg-[var(--primary-soft)] p-4 text-center text-sm font-semibold text-[var(--primary)]">
                  {animal.name} artıq sevgi dolu yeni evinə qovuşub!
                </div>
              )}

              <Button
                variant="outline"
                size="md"
                onClick={() => setContactModalOpen(true)}
                leftIcon={<MessageCircle className="h-4 w-4" aria-hidden="true" />}
                className="w-full"
              >
                Elan sahibinə mesaj yaz / Əlaqə
              </Button>
            </div>

            {/* Sosial paylaşım qısa yolları */}
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--border)] text-xs">
              <span className="text-[var(--text-muted)] font-medium">Paylaş:</span>
              <a
                href={`https://wa.me/?text=${shareText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-[var(--border)] px-3 py-1.5 font-semibold text-[var(--text)] hover:bg-[var(--primary-soft)]"
              >
                WhatsApp
              </a>
              <a
                href={`https://t.me/share/url?url=https://pawradise.az/animals/${animal.slug}&text=${shareText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-[var(--border)] px-3 py-1.5 font-semibold text-[var(--text)] hover:bg-[var(--primary-soft)]"
              >
                Telegram
              </a>
              <button
                type="button"
                onClick={handleShare}
                className="rounded-full border border-[var(--border)] px-3 py-1.5 font-semibold text-[var(--text)] hover:bg-[var(--primary-soft)] cursor-pointer"
              >
                Linki kopyala
              </button>
            </div>
          </div>

          {/* Elan sahibi kartı */}
          <div className="rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-soft)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[var(--text-muted)]">
                  Elan sahibi • {roleLabels[animal.owner.role]}
                </p>
                <p className="mt-1 flex items-center gap-1.5 font-heading text-lg font-bold text-[var(--text)]">
                  <span>{animal.owner.name}</span>
                  {animal.owner.verified && (
                    <BadgeCheck
                      className="h-5 w-5 text-[var(--primary)]"
                      aria-label="Təsdiqlənmiş profil"
                    />
                  )}
                </p>
              </div>
              <Badge status="neutral">{formatAzDate(animal.createdAt)}</Badge>
            </div>
            <p className="mt-3 flex items-center gap-2 rounded-xl bg-[var(--bg)] px-3.5 py-2.5 text-xs text-[var(--text-muted)]">
              <Lock className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
              <span>
                Məxfilik qorunur: telefon və e-poçt yalnız daxil olmuş istifadəçilərə
                elan sahibinin icazəsi ilə göstərilir.
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Xilas hekayəsi + Sağlamlıq bloku + Təxmini yerləşmə */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 space-y-6">
          <div className="rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 shadow-[var(--shadow-soft)] space-y-3">
            <h2 className="font-heading text-2xl font-bold text-[var(--text)]">
              Xilas hekayəsi və xarakteri
            </h2>
            <p className="text-base leading-relaxed text-[var(--text)]">
              {animal.rescueStory}
            </p>
            <p className="text-sm leading-relaxed text-[var(--text-muted)]">
              {animal.description}
            </p>
          </div>

          {/* Təxmini xəritə mövqeyi (Məxfilik qaydası: ~1-2 km dairə) */}
          <div className="rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 shadow-[var(--shadow-soft)] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-[var(--text)] flex items-center gap-2">
                <MapPin className="h-5 w-5 text-[var(--primary)]" aria-hidden="true" />
                <span>Təxmini yerləşmə (~1–2 km radius)</span>
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                {animal.regionName} iqtisadi rayonu, {animal.districtName} ərazisi.
                Məxfilik üçün dəqiq şəxsi ünvan heç vaxt ictimai göstərilmir.
              </p>
            </div>
            <Link
              href={`/map?region=${animal.regionId}`}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-[var(--primary-soft)] px-5 py-2 text-sm font-semibold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white dark:hover:text-[#121A16] transition-colors"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Xəritədə göstər</span>
            </Link>
          </div>
        </section>

        {/* Sağlamlıq bloku */}
        <section className="lg:col-span-5 rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 shadow-[var(--shadow-soft)] space-y-5">
          <h2 className="font-heading text-2xl font-bold text-[var(--text)] flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-[var(--primary)]" aria-hidden="true" />
            <span>Sağlamlıq və baytar qeydləri</span>
          </h2>

          <div className="grid grid-cols-2 gap-3">
            {healthMetrics.map((metric) => (
              <div
                key={metric.label}
                className={cn(
                  "rounded-2xl border p-3.5 text-sm font-semibold flex items-center gap-2",
                  metric.ok
                    ? "border-[var(--status-available)]/30 bg-[var(--status-available-soft)] text-[var(--status-available)]"
                    : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)]"
                )}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{metric.label}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
              <Syringe className="h-4 w-4" aria-hidden="true" />
              <span>Peyvənd tarixçəsi</span>
            </h3>
            {animal.health.vaccines.length > 0 ? (
              <ul className="space-y-2 text-sm">
                {animal.health.vaccines.map((vac) => (
                  <li
                    key={vac.name}
                    className="flex items-center justify-between rounded-xl bg-[var(--bg)] px-3.5 py-2.5 border border-[var(--border)]/70"
                  >
                    <span className="font-medium text-[var(--text)]">{vac.name}</span>
                    <span className="text-xs text-[var(--text-muted)]">
                      {formatAzDate(vac.date)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">
                İlkin baytar yoxlamasından keçib, peyvənd növbəsindədir.
              </p>
            )}
          </div>

          {animal.health.specialNeeds && (
            <div className="rounded-2xl bg-[var(--accent-soft)] p-4 text-xs leading-relaxed text-[#9A4E10] dark:text-[var(--accent)] font-medium">
              Xüsusi qeyd: {animal.health.specialNeeds}
            </div>
          )}
        </section>
      </div>

      {/* Oxşar heyvanlar */}
      {similarAnimals.length > 0 && (
        <section className="space-y-6 pt-4">
          <h2 className="font-heading text-2xl font-bold text-[var(--text)] sm:text-3xl">
            Oxşar dostlar ({animal.regionName} və eyni növ)
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similarAnimals.map((item, idx) => (
              <PeekAnimalCard
                key={item.id}
                animal={item}
                index={idx}
                onFavoriteRequest={setFavoritePromptAnimal}
              />
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Modal */}
      <Modal
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={`${animal.name} — Fotoqalereya`}
        maxWidthClassName="max-w-3xl"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-black/5">
          <Image
            src={activePhoto.url}
            alt={activePhoto.alt}
            fill
            sizes="90vw"
            className="object-contain"
          />
        </div>
      </Modal>

      {/* Sahiblənmə Müraciəti Modalı (Bölmə 9) */}
      <Modal
        open={adoptModalOpen}
        onClose={() => setAdoptModalOpen(false)}
        title={`${animal.name} üçün sahiblənmə müraciəti`}
        description="Bu mərhələdə forma nümunə (demo) rejimində işləyir; Mərhələ 7-də real verilənlər bazasına qoşulacaq."
        maxWidthClassName="max-w-2xl"
      >
        <form onSubmit={handleAdoptionSubmit} className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
          {adoptError && (
            <div role="alert" className="rounded-xl bg-[var(--status-urgent-soft)] px-4 py-3 text-xs font-semibold text-[var(--status-urgent)]">
              {adoptError}
            </div>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold mb-1">Ad və soyad *</label>
              <input
                type="text"
                required
                value={adoptForm.fullName}
                onChange={(e) => setAdoptForm({ ...adoptForm, fullName: e.target.value })}
                placeholder="Məs. Aysel Nümunə"
                className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Əlaqə telefonu *</label>
              <input
                type="tel"
                required
                value={adoptForm.phone}
                onChange={(e) => setAdoptForm({ ...adoptForm, phone: e.target.value })}
                placeholder="+994 00 000 00 00"
                className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Yaşayış növü</label>
              <select
                value={adoptForm.housingType}
                onChange={(e) => setAdoptForm({ ...adoptForm, housingType: e.target.value })}
                className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm"
              >
                <option value="apartment">Mənzil</option>
                <option value="house">Həyət evi</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Mülkiyyət</label>
              <select
                value={adoptForm.ownership}
                onChange={(e) => setAdoptForm({ ...adoptForm, ownership: e.target.value })}
                className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm"
              >
                <option value="own">Şəxsi ev</option>
                <option value="rent">Kirayə (ev sahibinin icazəsi ilə)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Ailə üzvlərinin sayı</label>
              <input
                type="number"
                min={1}
                max={15}
                value={adoptForm.householdCount}
                onChange={(e) => setAdoptForm({ ...adoptForm, householdCount: e.target.value })}
                className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Gündəlik tək qalma müddəti (saat)</label>
              <input
                type="number"
                min={0}
                max={24}
                value={adoptForm.aloneHours}
                onChange={(e) => setAdoptForm({ ...adoptForm, aloneHours: e.target.value })}
                className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Evdə uşaq və ya digər heyvanlar varmı?</label>
            <input
              type="text"
              value={adoptForm.hasKidsOrPets}
              onChange={(e) => setAdoptForm({ ...adoptForm, hasKidsOrPets: e.target.value })}
              className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Heyvan saxlama təcrübəniz</label>
            <textarea
              rows={2}
              value={adoptForm.experience}
              onChange={(e) => setAdoptForm({ ...adoptForm, experience: e.target.value })}
              placeholder="Əvvəl it və ya pişik saxlamısınızmı?"
              className="w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] p-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Sahiblənmə səbəbiniz *</label>
            <textarea
              rows={3}
              required
              value={adoptForm.reason}
              onChange={(e) => setAdoptForm({ ...adoptForm, reason: e.target.value })}
              placeholder={`Niyə məhz ${animal.name} ilə dost olmaq istəyirsiniz?`}
              className="w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] p-3 text-sm"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[var(--text)] cursor-pointer">
            <input
              type="checkbox"
              checked={adoptForm.vetBudgetReady}
              onChange={(e) => setAdoptForm({ ...adoptForm, vetBudgetReady: e.target.checked })}
              className="mt-0.5 h-4 w-4 accent-[var(--primary)]"
            />
            <span>Baytar müayinəsi, peyvənd və qida xərclərini qarşılamağa hazıram.</span>
          </label>

          <label className="flex items-start gap-2.5 text-xs text-[var(--text)] cursor-pointer">
            <input
              type="checkbox"
              checked={adoptForm.consent}
              onChange={(e) => setAdoptForm({ ...adoptForm, consent: e.target.checked })}
              className="mt-0.5 h-4 w-4 accent-[var(--primary)]"
            />
            <span>
              Müraciətdəki məlumatların yalnız bu elanın sahibi ilə paylaşılmasına razıyam. *
            </span>
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setAdoptModalOpen(false)}>
              Ləğv et
            </Button>
            <Button type="submit" variant="primary">
              Müraciəti göndər (Demo)
            </Button>
          </div>
        </form>
      </Modal>

      {/* Şikayət Modalı */}
      <Modal
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Elan barədə şikayət"
        description="Saxta elan, spam və ya heyvanlara qarşı uyğunsuz davranış gördükdə bizə bildirin."
      >
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Səbəb</label>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm"
            >
              <option value="fake">Saxta elan</option>
              <option value="spam">Spam və ya reklam</option>
              <option value="cruelty">Qəddar rəftar şübhəsi</option>
              <option value="wrong_info">Yanlış məlumat</option>
              <option value="other">Digər</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Qısa şərh</label>
            <textarea
              rows={3}
              value={reportNote}
              onChange={(e) => setReportNote(e.target.value)}
              placeholder="Ətraflı məlumat yazın..."
              className="w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] p-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setReportModalOpen(false)}>
              {az.ui.close}
            </Button>
            <Button type="submit" variant="danger">
              Şikayəti göndər
            </Button>
          </div>
        </form>
      </Modal>

      {/* Əlaqə/Mesaj üçün giriş modalı */}
      <Modal
        open={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        title="Elan sahibi ilə əlaqə"
        footer={
          <>
            <Button variant="ghost" onClick={() => setContactModalOpen(false)}>
              {az.ui.close}
            </Button>
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--primary)] px-5 py-2 text-sm font-semibold text-white dark:text-[#121A16]"
            >
              {az.nav.login}
            </Link>
          </>
        }
      >
        <p>
          Elan sahibinin əlaqə məlumatlarını görmək və platforma daxilində birbaşa
          mesaj yazmaq üçün hesabınıza daxil olun. (Real mesajlaşma Mərhələ 7-də
          Supabase Realtime ilə aktivləşəcək.)
        </p>
      </Modal>

      {/* Sevimlilər modalı */}
      <Modal
        open={Boolean(favoritePromptAnimal)}
        onClose={() => setFavoritePromptAnimal(null)}
        title={az.home.card.favoriteAuthTitle}
        footer={
          <Button variant="primary" onClick={() => setFavoritePromptAnimal(null)}>
            {az.ui.close}
          </Button>
        }
      >
        <p>{az.home.card.favoriteAuthDescription}</p>
      </Modal>
    </div>
  );
}
