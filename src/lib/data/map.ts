import { MOCK_ANIMALS } from "@/data/mock/animals";
import { MOCK_LOST_FOUND, MOCK_SHELTERS } from "@/data/mock/community";
import type { AnimalSpecies } from "@/types/animal";

export type MapMarkerType = "available" | "urgent" | "shelter" | "lost" | "foster";

export interface MapMarkerItem {
  id: string;
  markerType: MapMarkerType;
  title: string;
  subtitle: string;
  species: AnimalSpecies | "mixed";
  regionId: string;
  regionName: string;
  districtId?: string;
  districtName: string;
  lat: number;
  lng: number;
  photoUrl?: string;
  href: string;
  statusLabel: string;
  isDemo: boolean;
  privacyRadiusMeters: number;
}

export const MARKER_META: Record<
  MapMarkerType,
  { label: string; color: string; bgSoft: string; shortIcon: string }
> = {
  available: {
    label: "Sahibləndirmə",
    color: "#245C46",
    bgSoft: "#DDEFE4",
    shortIcon: "paw",
  },
  urgent: {
    label: "Təcili xilasetmə",
    color: "#C83E3B",
    bgSoft: "#FDE8E8",
    shortIcon: "alert",
  },
  shelter: {
    label: "Sığınacaq",
    color: "#2A6F97",
    bgSoft: "#E1F0F8",
    shortIcon: "home",
  },
  lost: {
    label: "İtmiş heyvan",
    color: "#D97724",
    bgSoft: "#FEF0E2",
    shortIcon: "search",
  },
  foster: {
    label: "Müvəqqəti yuva",
    color: "#7B4B94",
    bgSoft: "#F1E7F7",
    shortIcon: "heart",
  },
};

export function getAllMapMarkers(): MapMarkerItem[] {
  const animalMarkers: MapMarkerItem[] = MOCK_ANIMALS.filter(
    (a) => a.status !== "adopted"
  ).map((animal) => ({
    id: `animal-${animal.id}`,
    markerType: animal.status as "available" | "urgent" | "foster",
    title: animal.name,
    subtitle: `${animal.breed} • ${animal.ageLabel}`,
    species: animal.species,
    regionId: animal.regionId,
    regionName: animal.regionName,
    districtId: animal.districtId,
    districtName: animal.districtName,
    lat: animal.approxLat,
    lng: animal.approxLng,
    photoUrl: animal.photoUrl,
    href: `/animals/${animal.slug}`,
    statusLabel:
      animal.status === "urgent"
        ? "Təcili yuva axtarır"
        : animal.status === "foster"
          ? "Müvəqqəti yuva"
          : "Sahibləndirilə bilər",
    isDemo: animal.isDemo,
    privacyRadiusMeters: 1500,
  }));

  const shelterMarkers: MapMarkerItem[] = MOCK_SHELTERS.map((shelter) => ({
    id: `shelter-${shelter.id}`,
    markerType: "shelter",
    title: shelter.name,
    subtitle: `${shelter.currentAnimals}/${shelter.capacity} heyvan • ${shelter.workingHours}`,
    species: "mixed",
    regionId: shelter.regionId,
    regionName: shelter.regionName,
    districtName: shelter.districtName,
    lat: shelter.approxLat,
    lng: shelter.approxLng,
    href: "/shelters",
    statusLabel: "Təsdiqlənmiş sığınacaq",
    isDemo: shelter.isDemo,
    privacyRadiusMeters: 0,
  }));

  const lostMarkers: MapMarkerItem[] = MOCK_LOST_FOUND.filter(
    (item) => item.type === "lost" && item.status === "open"
  ).map((lost) => ({
    id: `lost-${lost.id}`,
    markerType: "lost",
    title: lost.petName,
    subtitle: `${lost.breed} • ${lost.approxArea}`,
    species: lost.species,
    regionId: lost.regionId,
    regionName: lost.regionName,
    districtName: lost.districtName,
    lat: lost.approxLat,
    lng: lost.approxLng,
    photoUrl: lost.photoUrl,
    href: "/lost-found",
    statusLabel: "İtmiş heyvan",
    isDemo: lost.isDemo,
    privacyRadiusMeters: 1500,
  }));

  return [...animalMarkers, ...shelterMarkers, ...lostMarkers];
}
