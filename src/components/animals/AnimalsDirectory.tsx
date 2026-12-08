"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterChip } from "@/components/ui/FilterChip";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { CatIcon, DogIcon, PawIcon } from "@/components/ui/AnimalIcons";
import { PeekAnimalCard } from "@/components/scroll/PeekAnimalCard";
import { queryAnimals } from "@/lib/data/animals";
import { getDistrictsByRegion, getEconomicRegions } from "@/lib/data/regions";
import { az } from "@/lib/i18n";
import type {
  AgeGroup,
  AnimalFilterQuery,
  AnimalGender,
  AnimalProfile,
  AnimalSize,
  AnimalSpecies,
  AnimalStatus,
  AnimalSummary,
} from "@/types/animal";
import { cn } from "@/lib/cn";

interface AnimalsDirectoryProps {
  initialAnimals?: AnimalProfile[];
}

export function AnimalsDirectory({ initialAnimals }: AnimalsDirectoryProps = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const regions = React.useMemo(() => getEconomicRegions(), []);

  const currentQuery: AnimalFilterQuery = React.useMemo(
    () => ({
      q: searchParams.get("q") ?? "",
      species: (searchParams.get("species") ?? "") as AnimalSpecies | "",
      status: (searchParams.get("status") ?? "") as AnimalStatus | "",
      regionId: searchParams.get("region") ?? "",
      districtId: searchParams.get("district") ?? "",
      ageGroup: (searchParams.get("age") ?? "") as AgeGroup | "",
      size: (searchParams.get("size") ?? "") as AnimalSize | "",
      gender: (searchParams.get("gender") ?? "") as AnimalGender | "",
      vaccinated: (searchParams.get("vaccinated") ?? "") as "yes" | "no" | "",
      sort: (searchParams.get("sort") ?? "newest") as "newest" | "urgent" | "name",
      page: Number(searchParams.get("page") ?? "1") || 1,
      pageSize: 9,
    }),
    [searchParams]
  );

  const [searchInput, setSearchInput] = React.useState(currentQuery.q ?? "");
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);
  const [favoriteIds, setFavoriteIds] = React.useState<Set<string>>(new Set());
  const { showToast } = useToast();

  React.useEffect(() => {
    let active = true;
    fetch("/api/favorites")
      .then((res) => (res.ok ? res.json() : { ids: [] }))
      .then((data: { ids?: string[] }) => {
        if (active && Array.isArray(data.ids)) {
          setFavoriteIds(new Set(data.ids));
        }
      })
      .catch(() => {
        // ignore
      });
    return () => {
      active = false;
    };
  }, []);

  const handleFavoriteClick = async (animal: AnimalSummary) => {
    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ animalId: animal.id }),
      });
      if (res.status === 401) {
        setFavoritePromptAnimal(animal);
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as { favorited?: boolean };
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (data.favorited) next.add(animal.id);
        else next.delete(animal.id);
        return next;
      });
      showToast(
        data.favorited
          ? `${animal.name} sevimlilərinizə əlavə olundu.`
          : `${animal.name} sevimlilərdən çıxarıldı.`,
        data.favorited ? "success" : "info"
      );
    } catch {
      setFavoritePromptAnimal(animal);
    }
  };
  const [favoritePromptAnimal, setFavoritePromptAnimal] =
    React.useState<AnimalSummary | null>(null);
  const [pawAngle, setPawAngle] = React.useState(0);

  // Səhifə-daxili mikro scroll effekti (Bölmə 2A.3: pəncə ikonu addım atır)
  React.useEffect(() => {
    const onScroll = () => {
      setPawAngle(Math.sin(window.scrollY / 90) * 14);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    setSearchInput(currentQuery.q ?? "");
  }, [currentQuery.q]);

  const updateParams = React.useCallback(
    (updates: Record<string, string | undefined>, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (!value) {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }
      if (resetPage) {
        next.delete("page");
      }
      const qs = next.toString();
      router.replace(qs ? `/animals?${qs}` : "/animals", { scroll: false });
    },
    [router, searchParams]
  );

  // 300ms debounce axtarış
  React.useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === (currentQuery.q ?? "").trim()) return;
    const timer = window.setTimeout(() => {
      updateParams({ q: trimmed || undefined });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput, currentQuery.q, updateParams]);

  const districts = React.useMemo(
    () => getDistrictsByRegion(currentQuery.regionId ?? ""),
    [currentQuery.regionId]
  );

  const result = React.useMemo(
    () => queryAnimals(currentQuery, initialAnimals),
    [currentQuery, initialAnimals]
  );

  const activeFilterCount = [
    currentQuery.species,
    currentQuery.status,
    currentQuery.regionId,
    currentQuery.districtId,
    currentQuery.ageGroup,
    currentQuery.size,
    currentQuery.gender,
    currentQuery.vaccinated,
    currentQuery.q,
  ].filter(Boolean).length;

  const resetAllFilters = () => {
    setSearchInput("");
    router.replace("/animals", { scroll: false });
  };

  const selectClass =
    "min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm text-[var(--text)] focus:border-[var(--primary)]";

  const filterFormFields = (
    <div className="space-y-4">
      <div>
        <label htmlFor="filter-region" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
          İqtisadi rayon (Azərbaycan)
        </label>
        <select
          id="filter-region"
          value={currentQuery.regionId}
          onChange={(e) =>
            updateParams({
              region: e.target.value || undefined,
              district: undefined,
            })
          }
          className={selectClass}
        >
          <option value="">Bütün Azərbaycan (14 region)</option>
          {regions.map((region) => (
            <option key={region.id} value={region.id}>
              {region.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-district" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
          Şəhər / İnzibati rayon
        </label>
        <select
          id="filter-district"
          value={currentQuery.districtId}
          disabled={!currentQuery.regionId}
          onChange={(e) =>
            updateParams({ district: e.target.value || undefined })
          }
          className={cn(selectClass, !currentQuery.regionId && "opacity-60")}
        >
          <option value="">
            {currentQuery.regionId
              ? "Bütün rayonlar"
              : "Əvvəlcə iqtisadi rayon seçin"}
          </option>
          {districts.map((dist) => (
            <option key={dist.id} value={dist.id}>
              {dist.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
        <div>
          <label htmlFor="filter-status" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
            Sahibləndirmə statusu
          </label>
          <select
            id="filter-status"
            value={currentQuery.status}
            onChange={(e) =>
              updateParams({ status: e.target.value || undefined })
            }
            className={selectClass}
          >
            <option value="">Bütün statuslar</option>
            <option value="available">{az.statuses.available}</option>
            <option value="urgent">{az.statuses.urgent}</option>
            <option value="foster">{az.statuses.foster}</option>
            <option value="adopted">{az.statuses.adopted}</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-age" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
            Yaş aralığı
          </label>
          <select
            id="filter-age"
            value={currentQuery.ageGroup}
            onChange={(e) =>
              updateParams({ age: e.target.value || undefined })
            }
            className={selectClass}
          >
            <option value="">İstənilən yaş</option>
            <option value="baby">Balaca (0–1 yaş)</option>
            <option value="young">Cavan (1–3 yaş)</option>
            <option value="adult">Yetkin (3–8 yaş)</option>
            <option value="senior">Yaşlı (8+ yaş)</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-size" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
            Ölçü
          </label>
          <select
            id="filter-size"
            value={currentQuery.size}
            onChange={(e) =>
              updateParams({ size: e.target.value || undefined })
            }
            className={selectClass}
          >
            <option value="">İstənilən ölçü</option>
            <option value="small">Kiçik</option>
            <option value="medium">Orta</option>
            <option value="large">Böyük</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-gender" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
            Cinsiyyət
          </label>
          <select
            id="filter-gender"
            value={currentQuery.gender}
            onChange={(e) =>
              updateParams({ gender: e.target.value || undefined })
            }
            className={selectClass}
          >
            <option value="">Fərqi yoxdur</option>
            <option value="male">Erkək</option>
            <option value="female">Dişi</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-vaccinated" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
            Peyvənd vəziyyəti
          </label>
          <select
            id="filter-vaccinated"
            value={currentQuery.vaccinated}
            onChange={(e) =>
              updateParams({ vaccinated: e.target.value || undefined })
            }
            className={selectClass}
          >
            <option value="">Hamısı</option>
            <option value="yes">Peyvəndlidir</option>
            <option value="no">Peyvənd gözləyir</option>
          </select>
        </div>
      </div>

      {activeFilterCount > 0 && (
        <Button
          variant="soft"
          size="md"
          onClick={resetAllFilters}
          leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
          className="w-full"
        >
          {az.ui.resetFilters} ({activeFilterCount})
        </Button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Başlıq */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge status="available">Azərbaycan üzrə elanlar</Badge>
            <Badge status="demo">35 demo elan • 14 iqtisadi rayon</Badge>
          </div>
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              style={{ transform: `rotate(${pawAngle}deg)` }}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)] transition-transform duration-150"
            >
              <PawIcon size={26} />
            </span>
            <h1 className="font-heading text-3xl font-bold text-[var(--text)] sm:text-4xl">
              Sahiblənilə bilən heyvanlar
            </h1>
          </div>
          <p className="max-w-2xl text-sm text-[var(--text-muted)] sm:text-base">
            Bütün coğrafi filtrlər yalnız Azərbaycan Respublikasının 14 iqtisadi rayonunu və
            şəhər/rayonlarını əhatə edir.
          </p>
        </div>

        <Link
          href="/map"
          className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full border-2 border-[var(--primary)] px-5 py-2 text-sm font-semibold text-[var(--primary)] hover:bg-[var(--primary-soft)] transition-colors md:self-auto"
        >
          <Compass className="h-4 w-4" aria-hidden="true" />
          <span>Xəritədə bax</span>
        </Link>
      </div>

      {/* Axtarış + Sürətli Növ Filtrləri + Sıralama */}
      <div className="sticky top-[68px] z-20 mt-7 rounded-[22px] border border-[var(--border)] bg-[var(--surface)]/95 p-4 shadow-[var(--shadow-soft)] backdrop-blur-md">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Axtarış inputu */}
          <div className="relative flex-1 max-w-xl">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Ad, cins, şəhər və ya rayon üzrə axtar (məs. Pamuq, Şəki, pişik)..."
              aria-label="Heyvan axtarışı"
              className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] pl-10 pr-10 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)]"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  updateParams({ q: undefined });
                }}
                aria-label="Axtarışı təmizlə"
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--primary-soft)] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Sürətli növ çipləri + sıralama + mobil filtr düyməsi */}
          <div className="flex flex-wrap items-center gap-2">
            <FilterChip
              active={!currentQuery.species}
              onClick={() => updateParams({ species: undefined })}
            >
              Hamısı
            </FilterChip>
            <FilterChip
              active={currentQuery.species === "dog"}
              icon={<DogIcon size={16} />}
              onClick={() =>
                updateParams({
                  species: currentQuery.species === "dog" ? undefined : "dog",
                })
              }
            >
              İtlər
            </FilterChip>
            <FilterChip
              active={currentQuery.species === "cat"}
              icon={<CatIcon size={16} />}
              onClick={() =>
                updateParams({
                  species: currentQuery.species === "cat" ? undefined : "cat",
                })
              }
            >
              Pişiklər
            </FilterChip>
            <FilterChip
              active={currentQuery.species === "other"}
              icon={<PawIcon size={16} />}
              onClick={() =>
                updateParams({
                  species: currentQuery.species === "other" ? undefined : "other",
                })
              }
            >
              Digər
            </FilterChip>

            <select
              aria-label="Sıralama"
              value={currentQuery.sort}
              onChange={(e) => updateParams({ sort: e.target.value })}
              className="min-h-[44px] rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 text-sm font-medium text-[var(--text)]"
            >
              <option value="newest">Ən yeni</option>
              <option value="urgent">Təcili əvvəl</option>
              <option value="name">Ada görə (A–Z)</option>
            </select>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex lg:hidden min-h-[44px] items-center gap-2 rounded-full bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white dark:text-[#121A16] cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Filtrlər</span>
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-white/25 px-2 py-0.5 text-xs">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Əsas məzmun: Sol filtr paneli (Desktop) + Sağ elan gridi */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside
          aria-label="Ətraflı filtrlər"
          className="hidden lg:block lg:col-span-3"
        >
          <div className="sticky top-[168px] rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-soft)]">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-[var(--text)]">
                Filtrlər
              </h2>
              {activeFilterCount > 0 && (
                <Badge status="available">{activeFilterCount} aktiv</Badge>
              )}
            </div>
            {filterFormFields}
          </div>
        </aside>

        <div className="lg:col-span-9">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--text-muted)]">
            <p>
              Cəmi <strong className="text-[var(--text)]">{result.total}</strong>{" "}
              elan tapıldı
              {currentQuery.regionId && (
                <span>
                  {" "}
                  —{" "}
                  <strong className="text-[var(--primary)]">
                    {regions.find((r) => r.id === currentQuery.regionId)?.name}
                  </strong>
                </span>
              )}
            </p>
            <p>
              Səhifə {result.page} / {result.totalPages}
            </p>
          </div>

          {result.items.length === 0 ? (
            <EmptyState
              title="Seçdiyiniz filtrlərə uyğun elan tapılmadı"
              description="Axtarış sözünü dəyişin və ya filtrləri sıfırlayaraq bütün 14 iqtisadi rayon üzrə demo elanlara baxın."
              actionLabel={az.ui.resetFilters}
              onAction={resetAllFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {result.items.map((animal, idx) => (
                  <PeekAnimalCard
                    key={animal.id}
                    animal={animal}
                    index={idx}
                    isFavorited={favoriteIds.has(animal.id)}
                    onFavoriteRequest={handleFavoriteClick}
                  />
                ))}
              </div>

              {/* Səhifələmə (URL ?page=) */}
              {result.totalPages > 1 && (
                <nav
                  aria-label="Səhifələmə"
                  className="mt-10 flex flex-wrap items-center justify-center gap-2"
                >
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={result.page <= 1}
                    onClick={() =>
                      updateParams({ page: String(result.page - 1) }, false)
                    }
                    leftIcon={<ChevronLeft className="h-4 w-4" aria-hidden="true" />}
                  >
                    Əvvəlki
                  </Button>

                  {Array.from({ length: result.totalPages }, (_, i) => i + 1).map(
                    (pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        aria-current={pageNum === result.page ? "page" : undefined}
                        onClick={() =>
                          updateParams({ page: String(pageNum) }, false)
                        }
                        className={cn(
                          "inline-flex h-11 min-w-[44px] items-center justify-center rounded-full px-3 text-sm font-semibold transition-colors cursor-pointer",
                          pageNum === result.page
                            ? "bg-[var(--primary)] text-white dark:text-[#121A16]"
                            : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--primary-soft)]"
                        )}
                      >
                        {pageNum}
                      </button>
                    )
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={result.page >= result.totalPages}
                    onClick={() =>
                      updateParams({ page: String(result.page + 1) }, false)
                    }
                    rightIcon={<ChevronRight className="h-4 w-4" aria-hidden="true" />}
                  >
                    Növbəti
                  </Button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobil alt-çəkmə (Bottom Sheet) filtrlər */}
      <Modal
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Ətraflı filtrlər"
        description="Yalnız Azərbaycan üzrə şəhər, rayon və heyvan xüsusiyyətləri"
        footer={
          <Button
            variant="primary"
            onClick={() => setMobileFiltersOpen(false)}
            className="w-full"
          >
            Nəticələri göstər ({result.total})
          </Button>
        }
      >
        <div className="max-h-[60vh] overflow-y-auto pr-1">{filterFormFields}</div>
      </Modal>

      {/* Sevimlilər giriş təklifi modalı */}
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
