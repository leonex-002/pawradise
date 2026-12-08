import { MOCK_ANIMALS } from "@/data/mock/animals";
import type { AnimalFilterQuery, AnimalProfile } from "@/types/animal";

function normalizeAzText(input: string): string {
  return input
    .toLocaleLowerCase("az")
    .replaceAll("ə", "e")
    .replaceAll("ı", "i")
    .replaceAll("İ", "i")
    .replaceAll("ö", "o")
    .replaceAll("ü", "u")
    .replaceAll("ç", "c")
    .replaceAll("ş", "s")
    .replaceAll("ğ", "g");
}

export interface PaginatedAnimalsResult {
  items: AnimalProfile[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function getAllAnimals(): AnimalProfile[] {
  return MOCK_ANIMALS;
}

export function queryAnimals(
  query: AnimalFilterQuery,
  sourceAnimals: AnimalProfile[] = MOCK_ANIMALS
): PaginatedAnimalsResult {
  const pageSize = query.pageSize ?? 9;
  const searchTerm = query.q ? normalizeAzText(query.q.trim()) : "";

  let filtered = sourceAnimals.filter((animal) => {
    if (query.species && animal.species !== query.species) return false;
    if (query.status && animal.status !== query.status) return false;
    if (query.regionId && animal.regionId !== query.regionId) return false;
    if (query.districtId && animal.districtId !== query.districtId) return false;
    if (query.ageGroup && animal.ageGroup !== query.ageGroup) return false;
    if (query.size && animal.size !== query.size) return false;
    if (query.gender && animal.gender !== query.gender) return false;
    if (query.vaccinated === "yes" && !animal.vaccinated) return false;
    if (query.vaccinated === "no" && animal.vaccinated) return false;

    if (searchTerm) {
      const haystack = normalizeAzText(
        `${animal.name} ${animal.breed} ${animal.description} ${animal.regionName} ${animal.districtName} ${animal.healthSummary}`
      );
      if (!haystack.includes(searchTerm)) return false;
    }

    return true;
  });

  const sort = query.sort ?? "newest";
  filtered = [...filtered].sort((a, b) => {
    if (sort === "urgent") {
      const rank = { urgent: 0, foster: 1, available: 2, adopted: 3 };
      const diff = rank[a.status] - rank[b.status];
      if (diff !== 0) return diff;
    }
    if (sort === "name") {
      return a.name.localeCompare(b.name, "az");
    }
    return b.createdAt.localeCompare(a.createdAt);
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, query.page ?? 1), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    total,
    page: safePage,
    pageSize,
    totalPages,
  };
}

export function getAnimalBySlug(slug: string): AnimalProfile | undefined {
  return MOCK_ANIMALS.find((animal) => animal.slug === slug);
}

export function getSimilarAnimals(target: AnimalProfile, limit = 3): AnimalProfile[] {
  return MOCK_ANIMALS.filter((item) => item.id !== target.id && item.status !== "adopted")
    .sort((a, b) => {
      const aScore =
        (a.species === target.species ? 2 : 0) +
        (a.regionId === target.regionId ? 2 : 0);
      const bScore =
        (b.species === target.species ? 2 : 0) +
        (b.regionId === target.regionId ? 2 : 0);
      return bScore - aScore;
    })
    .slice(0, limit);
}

export function getRegionListingCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const animal of MOCK_ANIMALS) {
    counts[animal.regionId] = (counts[animal.regionId] ?? 0) + 1;
  }
  return counts;
}
