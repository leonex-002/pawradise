import { AZERBAIJAN_ECONOMIC_REGIONS } from "@/data/mock/regions";
import type { District, EconomicRegion } from "@/types/animal";

export function getEconomicRegions(): EconomicRegion[] {
  return AZERBAIJAN_ECONOMIC_REGIONS;
}

export function getRegionById(regionId: string): EconomicRegion | undefined {
  return AZERBAIJAN_ECONOMIC_REGIONS.find((region) => region.id === regionId);
}

export function getDistrictsByRegion(regionId: string): District[] {
  if (!regionId) return [];
  return getRegionById(regionId)?.districts ?? [];
}

export function getAllDistricts(): District[] {
  return AZERBAIJAN_ECONOMIC_REGIONS.flatMap((region) => region.districts);
}
