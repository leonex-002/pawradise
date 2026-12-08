"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  HeartHandshake,
  List,
  Map as MapIcon,
  MapPin,
  Search,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FilterChip } from "@/components/ui/FilterChip";
import { Skeleton } from "@/components/ui/Skeleton";
import { PawIcon } from "@/components/ui/AnimalIcons";
import { getEconomicRegions } from "@/lib/data/regions";
import {
  getAllMapMarkers,
  MARKER_META,
  type MapMarkerType,
} from "@/lib/data/map";
import type { AnimalSpecies } from "@/types/animal";
import { cn } from "@/lib/cn";

const LeafletMapCanvas = dynamic(
  () =>
    import("@/components/map/LeafletMapCanvas").then(
      (mod) => mod.LeafletMapCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[520px] lg:h-[650px] w-full flex-col items-center justify-center rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
        <Skeleton className="h-full w-full rounded-2xl" />
        <p className="mt-3 text-sm font-medium text-[var(--text-muted)]">
          Azərbaycan xəritəsi yüklənir...
        </p>
      </div>
    ),
  }
);

const ALL_TYPES: MapMarkerType[] = [
  "available",
  "urgent",
  "shelter",
  "lost",
  "foster",
];

function LegendIcon({ type }: { type: MapMarkerType }) {
  switch (type) {
    case "urgent":
      return <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />;
    case "shelter":
      return <Building2 className="h-3.5 w-3.5" aria-hidden="true" />;
    case "lost":
      return <Search className="h-3.5 w-3.5" aria-hidden="true" />;
    case "foster":
      return <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />;
    default:
      return <PawIcon size={14} />;
  }
}

export function AzerbaijanMapExplorer() {
  const searchParams = useSearchParams();
  const regions = React.useMemo(() => getEconomicRegions(), []);
  const allMarkers = React.useMemo(() => getAllMapMarkers(), []);

  const initialRegion = searchParams.get("region") ?? "";
  const initialLayer = searchParams.get("layer") as MapMarkerType | null;

  const [selectedRegionId, setSelectedRegionId] = React.useState(initialRegion);
  const [selectedDistrictId, setSelectedDistrictId] = React.useState("");
  const [activeTypes, setActiveTypes] = React.useState<Set<MapMarkerType>>(
    () =>
      initialLayer && ALL_TYPES.includes(initialLayer)
        ? new Set([initialLayer])
        : new Set(ALL_TYPES)
  );
  const [speciesFilter, setSpeciesFilter] = React.useState<AnimalSpecies | "">(
    ""
  );
  const [highlightedMarkerId, setHighlightedMarkerId] = React.useState<
    string | null
  >(null);
  const [mobileView, setMobileView] = React.useState<"map" | "list">("map");

  const toggleType = (type: MapMarkerType) => {
    setActiveTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) {
        if (next.size > 1) next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  };

  const selectedRegion = React.useMemo(
    () => regions.find((r) => r.id === selectedRegionId),
    [regions, selectedRegionId]
  );

  // Bütün markerlər (növ + tip filtrinə görə — region sayları üçün)
  const typeFilteredMarkers = React.useMemo(
    () =>
      allMarkers.filter((m) => {
        if (!activeTypes.has(m.markerType)) return false;
        if (speciesFilter && m.species !== "mixed" && m.species !== speciesFilter) {
          return false;
        }
        return true;
      }),
    [allMarkers, activeTypes, speciesFilter]
  );

  const regionCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    for (const m of typeFilteredMarkers) {
      counts[m.regionId] = (counts[m.regionId] ?? 0) + 1;
    }
    return counts;
  }, [typeFilteredMarkers]);

  // Seçilmiş region / rayon üzrə siyahı markerləri
  const visibleMarkers = React.useMemo(
    () =>
      typeFilteredMarkers.filter((m) => {
        if (selectedRegionId && m.regionId !== selectedRegionId) return false;
        if (selectedDistrictId) {
          if (m.districtId) {
            return m.districtId === selectedDistrictId;
          }
          const distName = selectedRegion?.districts.find(
            (d) => d.id === selectedDistrictId
          )?.name;
          if (distName && m.districtName !== distName) return false;
        }
        return true;
      }),
    [
      typeFilteredMarkers,
      selectedRegionId,
      selectedDistrictId,
      selectedRegion,
    ]
  );

  const speciesBreakdown = React.useMemo(() => {
    let dog = 0;
    let cat = 0;
    let other = 0;
    let shelter = 0;
    for (const m of visibleMarkers) {
      if (m.markerType === "shelter") shelter += 1;
      else if (m.species === "dog") dog += 1;
      else if (m.species === "cat") cat += 1;
      else other += 1;
    }
    return { dog, cat, other, shelter };
  }, [visibleMarkers]);

  const handleSelectRegion = React.useCallback((regId: string) => {
    setSelectedRegionId(regId);
    setSelectedDistrictId("");
  }, []);

  const handleResetView = React.useCallback(() => {
    setSelectedRegionId("");
    setSelectedDistrictId("");
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Başlıq */}
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <Badge status="available">14 İqtisadi Rayon • Naxçıvan daxil</Badge>
            <Badge status="demo">Demo koordinatlar (~1.5 km təxmini)</Badge>
          </div>
          <h1 className="font-heading text-3xl font-bold text-[var(--text)] sm:text-4xl">
            Azərbaycan İnteraktiv Heyvan Xəritəsi
          </h1>
          <p className="max-w-2xl text-sm text-[var(--text-muted)] sm:text-base">
            Xəritə yalnız Azərbaycan Respublikasının ərazisi ilə məhdudlaşır. İstənilən
            iqtisadi rayona klikləyərək onun şəhər/rayonlarını və aktiv elanları görün.
          </p>
        </div>

        {/* Mobil Xəritə / Siyahı tab keçidi */}
        <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface)] p-1 lg:hidden self-start">
          <button
            type="button"
            onClick={() => setMobileView("map")}
            className={cn(
              "inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-sm font-semibold cursor-pointer",
              mobileView === "map"
                ? "bg-[var(--primary)] text-white dark:text-[#121A16]"
                : "text-[var(--text-muted)]"
            )}
          >
            <MapIcon className="h-4 w-4" aria-hidden="true" />
            <span>Xəritə</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileView("list")}
            className={cn(
              "inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-sm font-semibold cursor-pointer",
              mobileView === "list"
                ? "bg-[var(--primary)] text-white dark:text-[#121A16]"
                : "text-[var(--text-muted)]"
            )}
          >
            <List className="h-4 w-4" aria-hidden="true" />
            <span>Siyahı ({visibleMarkers.length})</span>
          </button>
        </div>
      </header>

      {/* Filtrlər və Lejend paneli */}
      <section className="rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 shadow-[var(--shadow-soft)] space-y-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          {/* 5 rəngli marker qat filtri (Lejend + Filtr birlikdə) */}
          <div
            role="group"
            aria-label="Xəritə marker növləri"
            className="flex flex-wrap items-center gap-2"
          >
            {ALL_TYPES.map((type) => {
              const meta = MARKER_META[type];
              const isOn = activeTypes.has(type);
              return (
                <button
                  key={type}
                  type="button"
                  aria-pressed={isOn}
                  onClick={() => toggleType(type)}
                  className={cn(
                    "inline-flex min-h-[42px] items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                    isOn
                      ? "text-white shadow-xs"
                      : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] opacity-65 hover:opacity-100"
                  )}
                  style={
                    isOn
                      ? { backgroundColor: meta.color, borderColor: meta.color }
                      : undefined
                  }
                >
                  <LegendIcon type={type} />
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>

          {/* Növ və Region/Rayon seçiciləri */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Heyvan növü"
              value={speciesFilter}
              onChange={(e) =>
                setSpeciesFilter(e.target.value as AnimalSpecies | "")
              }
              className="h-[42px] rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-0 text-xs font-semibold text-[var(--text)]"
            >
              <option value="">Bütün növlər</option>
              <option value="dog">Yalnız itlər</option>
              <option value="cat">Yalnız pişiklər</option>
              <option value="other">Digər heyvanlar</option>
            </select>

            <select
              aria-label="İqtisadi rayon seçin"
              value={selectedRegionId}
              onChange={(e) => handleSelectRegion(e.target.value)}
              className="h-[42px] rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-0 text-xs font-semibold text-[var(--text)]"
            >
              <option value="">Bütün Azərbaycan (14 region)</option>
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({regionCounts[r.id] ?? 0})
                </option>
              ))}
            </select>

            {selectedRegion && (
              <select
                aria-label="Şəhər və ya rayon seçin"
                value={selectedDistrictId}
                onChange={(e) => setSelectedDistrictId(e.target.value)}
                className="h-[42px] rounded-full border border-[var(--primary)] bg-[var(--primary-soft)]/50 px-3.5 py-0 text-xs font-semibold text-[var(--primary)]"
              >
                <option value="">
                  {selectedRegion.name} — bütün rayonlar
                </option>
                {selectedRegion.districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Məxfilik qeydi */}
        <p className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
          <span>
            Məxfilik qoruması: şəxsi elanlarda dəqiq ev ünvanı deyil, ~1.5 km təxmini
            sahə göstərilir. Sığınacaqlar ictimai məntəqə kimi işarələnir.
          </span>
        </p>
      </section>

      {/* Split görünüş: Sol Xəritə (8 sütun) + Sağ Region & Siyahı Paneli (4 sütun) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div
          className={cn(
            "lg:col-span-8",
            mobileView === "list" && "hidden lg:block"
          )}
        >
          <LeafletMapCanvas
            markers={typeFilteredMarkers}
            regions={regions}
            selectedRegionId={selectedRegionId}
            selectedDistrictId={selectedDistrictId}
            highlightedMarkerId={highlightedMarkerId}
            regionCounts={regionCounts}
            onSelectRegion={handleSelectRegion}
            onSelectDistrict={setSelectedDistrictId}
            onResetView={handleResetView}
          />
        </div>

        {/* Sağ panel: Region məlumatı, 2-ci səviyyə rayonlar və elan siyahısı */}
        <aside
          aria-label="Xəritə elan siyahısı"
          className={cn(
            "lg:col-span-4 flex flex-col rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)] overflow-hidden lg:h-[650px]",
            mobileView === "map" && "hidden lg:flex"
          )}
        >
          {/* Panel başlığı + Geri / Bütün Azərbaycan */}
          <div className="border-b border-[var(--border)] p-4 space-y-3 bg-[var(--bg)]/60">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-heading text-lg font-bold text-[var(--text)]">
                  {selectedRegion ? selectedRegion.name : "Bütün Azərbaycan"}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {visibleMarkers.length} aktiv nöqtə • İt: {speciesBreakdown.dog} •
                  Pişik: {speciesBreakdown.cat} • Digər: {speciesBreakdown.other} •
                  Sığınacaq: {speciesBreakdown.shelter}
                </p>
              </div>
              {selectedRegion && (
                <Button
                  variant="soft"
                  size="sm"
                  onClick={handleResetView}
                  leftIcon={<ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Geri
                </Button>
              )}
            </div>

            {/* 2-ci səviyyə: seçilmiş iqtisadi rayonun şəhər/rayon çipləri */}
            {selectedRegion ? (
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pt-1">
                <FilterChip
                  active={!selectedDistrictId}
                  onClick={() => setSelectedDistrictId("")}
                  className="min-h-[34px] px-3 py-1 text-xs"
                >
                  Hamısı
                </FilterChip>
                {selectedRegion.districts.map((dist) => (
                  <FilterChip
                    key={dist.id}
                    active={selectedDistrictId === dist.id}
                    onClick={() => setSelectedDistrictId(dist.id)}
                    className="min-h-[34px] px-3 py-1 text-xs"
                  >
                    {dist.name}
                  </FilterChip>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pt-1">
                {regions.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleSelectRegion(r.id)}
                    className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text)] hover:border-[var(--primary)] hover:text-[var(--primary)] cursor-pointer"
                  >
                    {r.name} ({regionCounts[r.id] ?? 0})
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sürüşdürülən elan siyahısı (hover xəritədə vurğulayır) */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
            {visibleMarkers.length === 0 ? (
              <div className="py-12 text-center text-sm text-[var(--text-muted)]">
                Bu seçilmiş ərazidə cari filtrlərə uyğun nöqtə yoxdur.
              </div>
            ) : (
              visibleMarkers.map((item) => {
                const meta = MARKER_META[item.markerType];
                const isHovered = highlightedMarkerId === item.id;

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onMouseEnter={() => setHighlightedMarkerId(item.id)}
                    onMouseLeave={() => setHighlightedMarkerId(null)}
                    onFocus={() => setHighlightedMarkerId(item.id)}
                    onBlur={() => setHighlightedMarkerId(null)}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl border p-3 transition-all",
                      isHovered
                        ? "border-[var(--primary)] bg-[var(--primary-soft)]/50 shadow-xs"
                        : "border-[var(--border)] bg-[var(--bg)]/60 hover:border-[var(--primary)]/50"
                    )}
                  >
                    {item.photoUrl ? (
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[var(--primary-soft)]">
                        <Image
                          src={item.photoUrl}
                          alt={item.title}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div
                        className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl text-white"
                        style={{ backgroundColor: meta.color }}
                      >
                        <Building2 className="h-7 w-7" aria-hidden="true" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: meta.color }}
                          aria-hidden="true"
                        />
                        <h3 className="truncate font-heading text-sm font-bold text-[var(--text)]">
                          {item.title}
                        </h3>
                      </div>
                      <p className="truncate text-xs text-[var(--text-muted)]">
                        {item.subtitle}
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--primary)]">
                        <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {item.regionName}, {item.districtName}
                        </span>
                      </p>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
