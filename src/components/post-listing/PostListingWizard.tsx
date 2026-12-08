"use client";

import * as React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ImagePlus,
  MapPin,
  RotateCcw,
  Send,
  ShieldCheck,
  Star,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Stepper } from "@/components/ui/Stepper";
import { useToast } from "@/components/ui/Toast";
import {
  getDistrictsByRegion,
  getEconomicRegions,
} from "@/lib/data/regions";
import { createAnimalSchema } from "@/lib/validators/animal";
import { MAX_ANIMAL_PHOTOS_PER_LISTING } from "@/lib/media/constants";
import { cn } from "@/lib/cn";

const AzerbaijanLocationPicker = dynamic(
  () => import("@/components/post-listing/AzerbaijanLocationPicker"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[300px] w-full animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--primary-soft)]/30" />
    ),
  }
);

const DRAFT_STORAGE_KEY = "pawradise_post_listing_draft_v1";

const STEP_LABELS = [
  "Əsas məlumat",
  "Sağlamlıq",
  "Şəkillər",
  "Yerləşmə",
  "Hekayə",
  "Önizləmə",
] as const;

interface UploadedPhotoItem {
  storagePath: string;
  publicUrl: string;
  altText: string;
  isPrimary: boolean;
}

interface ListingDraft {
  name: string;
  species: "dog" | "cat" | "bird" | "rabbit" | "other";
  breed: string;
  ageMonths: number;
  ageLabel: string;
  gender: "male" | "female" | "unknown";
  size: "small" | "medium" | "large";
  vaccinated: boolean;
  sterilized: boolean;
  microchipped: boolean;
  parasiteTreated: boolean;
  healthSummary: string;
  specialNeeds: string;
  traits: Array<
    | "childFriendly"
    | "petFriendly"
    | "calm"
    | "active"
    | "houseTrained"
    | "specialCare"
  >;
  apartmentFriendly: boolean;
  beginnerFriendly: boolean;
  energyLevel: "low" | "medium" | "high";
  monthlyBudgetLevel: "low" | "medium" | "high";
  hypoallergenicFriendly: boolean;
  photos: UploadedPhotoItem[];
  regionId: string;
  districtId: string;
  approxLat: number;
  approxLng: number;
  description: string;
  rescueStory: string;
  freeAdoptionConfirmed: boolean;
  website: string;
}

const DEFAULT_DRAFT: ListingDraft = {
  name: "",
  species: "dog",
  breed: "Qarışıq cins",
  ageMonths: 8,
  ageLabel: "8 aylıq",
  gender: "unknown",
  size: "medium",
  vaccinated: false,
  sterilized: false,
  microchipped: false,
  parasiteTreated: false,
  healthSummary: "Baytar müayinəsindən keçib, aktiv və ünsiyyətcildir.",
  specialNeeds: "",
  traits: ["childFriendly"],
  apartmentFriendly: true,
  beginnerFriendly: true,
  energyLevel: "medium",
  monthlyBudgetLevel: "medium",
  hypoallergenicFriendly: false,
  photos: [],
  regionId: "baki",
  districtId: "baki-yasamal",
  approxLat: 40.39,
  approxLng: 49.81,
  description: "",
  rescueStory: "",
  freeAdoptionConfirmed: false,
  website: "",
};

const TRAIT_OPTIONS: Array<{
  id: ListingDraft["traits"][number];
  label: string;
}> = [
  { id: "childFriendly", label: "Uşaqlarla dost" },
  { id: "petFriendly", label: "Digər heyvanlarla uyğun" },
  { id: "calm", label: "Sakit xarakter" },
  { id: "active", label: "Enerjili və oynaq" },
  { id: "houseTrained", label: "Ev tərbiyəsi var" },
  { id: "specialCare", label: "Xüsusi qayğı tələb edir" },
];

interface PostListingWizardProps {
  isAuthenticated: boolean;
}

export function PostListingWizard({ isAuthenticated }: PostListingWizardProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const regions = React.useMemo(() => getEconomicRegions(), []);

  const [step, setStep] = React.useState(0);
  const [draft, setDraft] = React.useState<ListingDraft>(DEFAULT_DRAFT);
  const [draftRestored, setDraftRestored] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [stepError, setStepError] = React.useState<string | null>(null);
  const [submittedSlug, setSubmittedSlug] = React.useState<string | null>(null);

  // Qaralamanı localStorage-dan bərpa et
  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ListingDraft>;
        setDraft((prev) => ({ ...prev, ...parsed, website: "" }));
        setDraftRestored(true);
      }
    } catch {
      // localStorage əlçatan deyilsə, standart dəyərlə davam et
    }
  }, []);

  // Avto-qaralama (localStorage)
  React.useEffect(() => {
    if (submittedSlug) return;
    try {
      window.localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({ ...draft, website: "" })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [draft, submittedSlug]);

  const districts = React.useMemo(
    () => getDistrictsByRegion(draft.regionId),
    [draft.regionId]
  );

  const selectedRegion = regions.find((r) => r.id === draft.regionId);
  const selectedDistrict = districts.find((d) => d.id === draft.districtId);

  const updateField = <K extends keyof ListingDraft>(
    key: K,
    value: ListingDraft[K]
  ) => {
    setStepError(null);
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleRegionChange = (regionId: string) => {
    const region = regions.find((r) => r.id === regionId);
    const regionDistricts = getDistrictsByRegion(regionId);
    const firstDistrict = regionDistricts[0];
    setStepError(null);
    setDraft((prev) => ({
      ...prev,
      regionId,
      districtId: firstDistrict?.id ?? "",
      approxLat: region?.centerLat ?? prev.approxLat,
      approxLng: region?.centerLng ?? prev.approxLng,
    }));
  };

  const toggleTrait = (trait: ListingDraft["traits"][number]) => {
    setDraft((prev) => ({
      ...prev,
      traits: prev.traits.includes(trait)
        ? prev.traits.filter((t) => t !== trait)
        : [...prev.traits, trait],
    }));
  };

  const handlePhotoUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setStepError(null);

    if (!isAuthenticated) {
      setStepError(
        "Şəkil yükləmək üçün əvvəlcə Pawradise hesabınıza daxil olun. Qaralamanız avtomatik saxlanılır."
      );
      return;
    }

    const remaining = MAX_ANIMAL_PHOTOS_PER_LISTING - draft.photos.length;
    if (remaining <= 0) {
      setStepError(
        `Ən çoxu ${MAX_ANIMAL_PHOTOS_PER_LISTING} şəkil yükləyə bilərsiniz.`
      );
      return;
    }

    const selectedFiles = Array.from(files).slice(0, remaining);
    setUploading(true);

    try {
      const uploaded: UploadedPhotoItem[] = [];
      for (const file of selectedFiles) {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/upload/animal-photo", {
          method: "POST",
          body: formData,
        });

        const payload = (await res.json()) as {
          error?: string;
          storagePath?: string;
          publicUrl?: string;
        };

        if (!res.ok || !payload.storagePath || !payload.publicUrl) {
          setStepError(
            payload.error ?? "Şəkil yüklənərkən xəta baş verdi."
          );
          continue;
        }

        uploaded.push({
          storagePath: payload.storagePath,
          publicUrl: payload.publicUrl,
          altText: `${draft.name || "Heyvan"} — Pawradise elanı`,
          isPrimary: draft.photos.length === 0 && uploaded.length === 0,
        });
      }

      if (uploaded.length > 0) {
        setDraft((prev) => ({
          ...prev,
          photos: [...prev.photos, ...uploaded],
        }));
        showToast(
          `${uploaded.length} şəkil EXIF/GPS təmizlənərək yükləndi.`,
          "success"
        );
      }
    } finally {
      setUploading(false);
    }
  };

  const setPrimaryPhoto = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      photos: prev.photos.map((p, idx) => ({
        ...p,
        isPrimary: idx === index,
      })),
    }));
  };

  const removePhoto = (index: number) => {
    setDraft((prev) => {
      const next = prev.photos.filter((_, idx) => idx !== index);
      const first = next[0];
      if (first && !next.some((p) => p.isPrimary)) {
        next[0] = { ...first, isPrimary: true };
      }
      return { ...prev, photos: next };
    });
  };

  const validateCurrentStep = (): boolean => {
    setStepError(null);
    if (step === 0) {
      if (draft.name.trim().length < 2) {
        setStepError("Heyvanın adını daxil edin (ən azı 2 simvol).");
        return false;
      }
      if (draft.breed.trim().length < 2) {
        setStepError("Cins məlumatını daxil edin (məs: Qarışıq cins).");
        return false;
      }
    }
    if (step === 1 && draft.healthSummary.trim().length < 5) {
      setStepError("Sağlamlıq haqqında qısa məlumat yazın.");
      return false;
    }
    if (step === 2 && draft.photos.length === 0) {
      setStepError("Davam etmək üçün ən azı 1 şəkil yükləyin.");
      return false;
    }
    if (step === 3 && (!draft.regionId || !draft.districtId)) {
      setStepError("İqtisadi rayon və inzibati rayonu seçin.");
      return false;
    }
    if (step === 4 && draft.description.trim().length < 20) {
      setStepError("Heyvan haqqında ən azı 20 simvol təsvir yazın.");
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    setStep((prev) => Math.min(STEP_LABELS.length - 1, prev + 1));
  };

  const handleSubmit = async () => {
    setStepError(null);
    if (!isAuthenticated) {
      setStepError("Elanı göndərmək üçün əvvəlcə hesabınıza daxil olun.");
      return;
    }

    const parsed = createAnimalSchema.safeParse(draft);
    if (!parsed.success) {
      setStepError(
        parsed.error.issues[0]?.message ?? "Elan məlumatlarını yoxlayın."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/animals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const payload = (await res.json()) as {
        ok?: boolean;
        slug?: string;
        error?: string;
      };

      if (!res.ok || !payload.ok) {
        setStepError(payload.error ?? "Elan göndərilə bilmədi.");
        return;
      }

      try {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // ignore
      }

      setSubmittedSlug(payload.slug ?? "submitted");
      showToast("Elanınız moderasiya yoxlanışına göndərildi!", "success");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  const clearDraft = () => {
    setDraft(DEFAULT_DRAFT);
    setStep(0);
    setStepError(null);
    setDraftRestored(false);
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // ignore
    }
    showToast("Qaralama təmizləndi.", "info");
  };

  if (submittedSlug) {
    return (
      <div className="mx-auto max-w-2xl rounded-[var(--radius-card)] border border-[var(--status-available)]/35 bg-[var(--surface)] p-8 text-center shadow-[var(--shadow-card)]">
        <CheckCircle2
          className="mx-auto h-14 w-14 text-[var(--primary)]"
          aria-hidden="true"
        />
        <h2 className="mt-4 font-serif text-2xl font-bold text-[var(--text)]">
          Elanınız uğurla göndərildi!
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
          Təhlükəsizlik və keyfiyyət yoxlanışı (moderasiya) tamamlandıqdan sonra
          elanınız Azərbaycan üzrə bütün ziyarətçilərə görünəcək. Statusunu
          istifadəçi panelinizdən izləyə bilərsiniz.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard"
            className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--primary)] px-6 text-sm font-semibold text-white dark:text-[#121A16]"
          >
            Hesabıma keç
          </Link>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setSubmittedSlug(null);
              setDraft(DEFAULT_DRAFT);
              setStep(0);
            }}
          >
            Yeni elan paylaş
          </Button>
        </div>
      </div>
    );
  }

  const inputClass =
    "min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--primary)]";

  return (
    <div className="space-y-6">
      {!isAuthenticated && (
        <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-[var(--accent)]/50 bg-[var(--accent-soft)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold text-[var(--text)]">
              Elanı yayımlamaq və şəkil yükləmək üçün daxil olun
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              İndi formanı doldurmağa başlaya bilərsiniz — yazdığınız məlumatlar
              brauzerinizdə avto-qaralama kimi saxlanılır.
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link
              href="/login?next=/post-listing"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--primary)] px-5 text-sm font-semibold text-white dark:text-[#121A16]"
            >
              Daxil ol
            </Link>
            <Link
              href="/register?next=/post-listing"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary)]"
            >
              Qeydiyyat
            </Link>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
        <Stepper
          steps={STEP_LABELS}
          currentStep={step}
          onStepClick={(idx) => {
            if (idx <= step) {
              setStepError(null);
              setStep(idx);
            }
          }}
        />
        {draftRestored && (
          <button
            type="button"
            onClick={clearDraft}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[var(--text-muted)] hover:bg-[var(--primary-soft)] hover:text-[var(--primary)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Qaralamanı sıfırla</span>
          </button>
        )}
      </div>

      <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
        {stepError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-2xl border border-[var(--status-urgent)]/40 bg-[var(--status-urgent)]/10 p-4 text-sm text-[var(--status-urgent)]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{stepError}</span>
          </div>
        )}

        {/* ADDIM 1: Əsas məlumat */}
        {step === 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="animal-name"
                className="mb-1.5 block text-sm font-semibold"
              >
                Heyvanın adı *
              </label>
              <input
                id="animal-name"
                type="text"
                value={draft.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Məs: Pamuq, Şirin, Qara"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="animal-species"
                className="mb-1.5 block text-sm font-semibold"
              >
                Növü *
              </label>
              <select
                id="animal-species"
                value={draft.species}
                onChange={(e) =>
                  updateField(
                    "species",
                    e.target.value as ListingDraft["species"]
                  )
                }
                className={inputClass}
              >
                <option value="dog">İt</option>
                <option value="cat">Pişik</option>
                <option value="bird">Quş</option>
                <option value="rabbit">Dovşan</option>
                <option value="other">Digər</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="animal-breed"
                className="mb-1.5 block text-sm font-semibold"
              >
                Cinsi *
              </label>
              <input
                id="animal-breed"
                type="text"
                value={draft.breed}
                onChange={(e) => updateField("breed", e.target.value)}
                placeholder="Məs: Qarışıq cins, Van pişiyi"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="animal-gender"
                className="mb-1.5 block text-sm font-semibold"
              >
                Cinsiyyəti *
              </label>
              <select
                id="animal-gender"
                value={draft.gender}
                onChange={(e) =>
                  updateField(
                    "gender",
                    e.target.value as ListingDraft["gender"]
                  )
                }
                className={inputClass}
              >
                <option value="male">Erkək</option>
                <option value="female">Dişi</option>
                <option value="unknown">Bilinmir</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="animal-age-months"
                className="mb-1.5 block text-sm font-semibold"
              >
                Təxmini yaş (ay ilə) *
              </label>
              <input
                id="animal-age-months"
                type="number"
                min={0}
                max={300}
                value={draft.ageMonths}
                onChange={(e) => {
                  const months = Math.max(0, Number(e.target.value) || 0);
                  const autoLabel =
                    months < 12
                      ? `${months} aylıq`
                      : `${Math.floor(months / 12)} yaş`;
                  setDraft((prev) => ({
                    ...prev,
                    ageMonths: months,
                    ageLabel: autoLabel,
                  }));
                }}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="animal-size"
                className="mb-1.5 block text-sm font-semibold"
              >
                Ölçüsü *
              </label>
              <select
                id="animal-size"
                value={draft.size}
                onChange={(e) =>
                  updateField("size", e.target.value as ListingDraft["size"])
                }
                className={inputClass}
              >
                <option value="small">Kiçik</option>
                <option value="medium">Orta</option>
                <option value="large">Böyük</option>
              </select>
            </div>
          </div>
        )}

        {/* ADDIM 2: Sağlamlıq və xarakter */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <p className="mb-3 text-sm font-semibold">
                Tibbi göstəricilər
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {(
                  [
                    ["vaccinated", "Peyvəndləri vurulub"],
                    ["sterilized", "Sterilizasiya olunub"],
                    ["microchipped", "Mikroçipi var"],
                    ["parasiteTreated", "Parazit müalicəsi edilib"],
                    ["apartmentFriendly", "Mənzil həyatına uyğundur"],
                    ["beginnerFriendly", "İlk dəfə sahiblənənlər üçün uyğundur"],
                  ] as const
                ).map(([field, label]) => (
                  <label
                    key={field}
                    className="flex min-h-[48px] items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={draft[field]}
                      onChange={(e) => updateField(field, e.target.checked)}
                      className="h-4 w-4 accent-[var(--primary)]"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-3 text-sm font-semibold">Xarakter etiketləri</p>
              <div className="flex flex-wrap gap-2">
                {TRAIT_OPTIONS.map((trait) => {
                  const selected = draft.traits.includes(trait.id);
                  return (
                    <button
                      key={trait.id}
                      type="button"
                      onClick={() => toggleTrait(trait.id)}
                      aria-pressed={selected}
                      className={cn(
                        "min-h-[44px] rounded-full border px-4 text-sm font-medium transition-colors cursor-pointer",
                        selected
                          ? "border-[var(--primary)] bg-[var(--primary)] text-white dark:text-[#121A16]"
                          : "border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:border-[var(--primary)]"
                      )}
                    >
                      {trait.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="health-summary"
                className="mb-1.5 block text-sm font-semibold"
              >
                Sağlamlıq haqqında qısa qeyd *
              </label>
              <textarea
                id="health-summary"
                rows={3}
                value={draft.healthSummary}
                onChange={(e) => updateField("healthSummary", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="special-needs"
                className="mb-1.5 block text-sm font-semibold"
              >
                Xüsusi qayğı ehtiyacı (istəyə bağlı)
              </label>
              <input
                id="special-needs"
                type="text"
                value={draft.specialNeeds}
                onChange={(e) => updateField("specialNeeds", e.target.value)}
                placeholder="Məs: Pəhriz yeməyi və ya sakit mühit lazımdır"
                className={inputClass}
              />
            </div>
          </div>
        )}

        {/* ADDIM 3: Şəkillər */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-[var(--primary)]/25 bg-[var(--primary-soft)]/50 p-4 text-xs text-[var(--text)]">
              <div className="flex items-center gap-2 font-semibold text-[var(--primary)]">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Avtomatik EXIF və GPS təmizlənməsi aktivdir</span>
              </div>
              <p className="mt-1 text-[var(--text-muted)]">
                Yalnız JPEG, PNG və WebP (maks. 5 MB, ən çox 8 şəkil). SVG
                fayllarına icazə verilmir. Server bütün gizli kamera və GPS
                koordinatlarını avtomatik silir.
              </p>
            </div>

            <label className="flex min-h-[160px] flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[var(--primary)]/40 bg-[var(--bg)] p-6 text-center hover:border-[var(--primary)] cursor-pointer transition-colors">
              <UploadCloud
                className="h-10 w-10 text-[var(--primary)]"
                aria-hidden="true"
              />
              <span className="mt-3 text-sm font-semibold text-[var(--text)]">
                {uploading
                  ? "Şəkillər təhlükəsiz şəkildə emal olunur..."
                  : "Şəkil seçmək üçün klikləyin"}
              </span>
              <span className="mt-1 text-xs text-[var(--text-muted)]">
                {draft.photos.length} / {MAX_ANIMAL_PHOTOS_PER_LISTING} şəkil
                yüklənib
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={uploading}
                onChange={(e) => {
                  void handlePhotoUpload(e.target.files);
                  e.target.value = "";
                }}
                className="sr-only"
              />
            </label>

            {draft.photos.length > 0 && (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {draft.photos.map((photo, index) => (
                  <div
                    key={photo.storagePath}
                    className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.publicUrl}
                      alt={photo.altText}
                      className="h-36 w-full object-cover"
                    />
                    <div className="flex items-center justify-between gap-1 p-2">
                      <button
                        type="button"
                        onClick={() => setPrimaryPhoto(index)}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold cursor-pointer",
                          photo.isPrimary
                            ? "bg-[var(--primary)] text-white dark:text-[#121A16]"
                            : "bg-[var(--primary-soft)] text-[var(--primary)]"
                        )}
                      >
                        <Star className="h-3 w-3" aria-hidden="true" />
                        <span>{photo.isPrimary ? "Əsas" : "Əsas et"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        aria-label="Şəkli sil"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--status-urgent)] hover:bg-[var(--status-urgent)]/10 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ADDIM 4: Yerləşmə */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="listing-region"
                  className="mb-1.5 block text-sm font-semibold"
                >
                  İqtisadi rayon (Azərbaycan) *
                </label>
                <select
                  id="listing-region"
                  value={draft.regionId}
                  onChange={(e) => handleRegionChange(e.target.value)}
                  className={inputClass}
                >
                  {regions.map((region) => (
                    <option key={region.id} value={region.id}>
                      {region.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="listing-district"
                  className="mb-1.5 block text-sm font-semibold"
                >
                  İnzibati rayon / şəhər *
                </label>
                <select
                  id="listing-district"
                  value={draft.districtId}
                  onChange={(e) => updateField("districtId", e.target.value)}
                  className={inputClass}
                >
                  {districts.map((district) => (
                    <option key={district.id} value={district.id}>
                      {district.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text)]">
                  <MapPin className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                  Xəritədə təxmini ərazini kliklə seçin (yalnız Azərbaycan)
                </span>
                <span>
                  ~1.5 km məxfilik dairəsi ({draft.approxLat.toFixed(3)},{" "}
                  {draft.approxLng.toFixed(3)})
                </span>
              </div>
              <AzerbaijanLocationPicker
                lat={draft.approxLat}
                lng={draft.approxLng}
                onChange={({ lat, lng }) =>
                  setDraft((prev) => ({
                    ...prev,
                    approxLat: lat,
                    approxLng: lng,
                  }))
                }
                onOutOfBounds={() =>
                  setStepError(
                    "Yalnız Azərbaycan Respublikası daxilində nöqtə seçilə bilər."
                  )
                }
              />
            </div>
          </div>
        )}

        {/* ADDIM 5: Hekayə */}
        {step === 4 && (
          <div className="space-y-5">
            {/* Gizli anti-spam honeypot */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="hp-website">Website</label>
              <input
                id="hp-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={draft.website}
                onChange={(e) => updateField("website", e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="animal-description"
                className="mb-1.5 block text-sm font-semibold"
              >
                Heyvan haqqında təsvir * (ən azı 20 simvol)
              </label>
              <textarea
                id="animal-description"
                rows={4}
                value={draft.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Xarakteri, vərdişləri, sevdiyi oyunlar və yeni ailəsindən gözləntilər..."
                className={inputClass}
              />
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                {draft.description.trim().length} / 1500 simvol
              </p>
            </div>

            <div>
              <label
                htmlFor="animal-rescue-story"
                className="mb-1.5 block text-sm font-semibold"
              >
                Xilas hekayəsi (istəyə bağlı)
              </label>
              <textarea
                id="animal-rescue-story"
                rows={3}
                value={draft.rescueStory}
                onChange={(e) => updateField("rescueStory", e.target.value)}
                placeholder="Haradan və necə xilas edildiyini səmimi şəkildə bölüşün..."
                className={inputClass}
              />
            </div>
          </div>
        )}

        {/* ADDIM 6: Önizləmə və Təsdiq */}
        {step === 5 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              <div className="md:col-span-5">
                {draft.photos[0] ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={
                      (
                        draft.photos.find((p) => p.isPrimary) ?? draft.photos[0]
                      ).publicUrl
                    }
                    alt={draft.name}
                    className="h-64 w-full rounded-3xl object-cover border border-[var(--border)]"
                  />
                ) : (
                  <div className="flex h-64 items-center justify-center rounded-3xl border border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)]">
                    <ImagePlus className="h-10 w-10" aria-hidden="true" />
                  </div>
                )}
              </div>

              <div className="space-y-3 md:col-span-7">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge status="foster">Moderasiyaya hazır</Badge>
                  {draft.vaccinated && <Badge status="available">Peyvəndli</Badge>}
                </div>
                <h2 className="font-serif text-2xl font-bold text-[var(--text)]">
                  {draft.name || "Adsız dost"}
                </h2>
                <p className="text-sm text-[var(--text-muted)]">
                  {draft.breed} • {draft.ageLabel} •{" "}
                  {selectedRegion?.name ?? "Azərbaycan"}
                  {selectedDistrict ? `, ${selectedDistrict.name}` : ""}
                </p>
                <p className="text-sm leading-relaxed text-[var(--text)]">
                  {draft.description}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Sağlamlıq: {draft.healthSummary}
                </p>
              </div>
            </div>

            <label className="flex items-start gap-3 rounded-2xl border border-[var(--primary)]/30 bg-[var(--primary-soft)]/50 p-4 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={draft.freeAdoptionConfirmed}
                onChange={(e) =>
                  updateField("freeAdoptionConfirmed", e.target.checked)
                }
                className="mt-1 h-4 w-4 accent-[var(--primary)]"
              />
              <span>
                Təsdiq edirəm ki, bu elan <strong>tamamilə pulsuz</strong>{" "}
                sahibləndirmə üçündür, heyvan satışı deyil və məlumatlar
                doğrudur.
              </span>
            </label>
          </div>
        )}

        {/* Naviqasiya düymələri */}
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-6">
          <Button
            type="button"
            variant="outline"
            disabled={step === 0}
            onClick={() => {
              setStepError(null);
              setStep((prev) => Math.max(0, prev - 1));
            }}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Geri</span>
          </Button>

          {step < STEP_LABELS.length - 1 ? (
            <Button type="button" onClick={handleNext}>
              <span>Növbəti addım</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button
              type="button"
              disabled={submitting || !isAuthenticated}
              onClick={handleSubmit}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>
                {submitting ? "Göndərilir..." : "Elanı moderasiyaya göndər"}
              </span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
