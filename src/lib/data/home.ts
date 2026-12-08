import { MOCK_ANIMALS } from "@/data/mock/animals";
import { MOCK_LOST_FOUND, MOCK_SUCCESS_STORIES } from "@/data/mock/community";
import type {
  AnimalSummary,
  HomeCategorySummary,
  SuccessStorySummary,
} from "@/types/animal";

export function getHomeCategories(): HomeCategorySummary[] {
  const dogCount = MOCK_ANIMALS.filter((a) => a.species === "dog").length;
  const catCount = MOCK_ANIMALS.filter((a) => a.species === "cat").length;
  const otherCount = MOCK_ANIMALS.filter((a) => a.species === "other").length;

  return [
    { id: "dog", href: "/animals?species=dog", count: dogCount },
    { id: "cat", href: "/animals?species=cat", count: catCount },
    { id: "other", href: "/animals?species=other", count: otherCount },
    { id: "lostFound", href: "/lost-found", count: MOCK_LOST_FOUND.length },
  ];
}

export function getUrgentFeaturedAnimals(): AnimalSummary[] {
  return MOCK_ANIMALS.filter((animal) => animal.status === "urgent").slice(0, 3);
}

export function getRecentFeaturedAnimals(): AnimalSummary[] {
  return MOCK_ANIMALS.filter((animal) => animal.status !== "adopted").slice(0, 6);
}

export function getHomeSuccessStories(): SuccessStorySummary[] {
  return MOCK_SUCCESS_STORIES.slice(0, 2);
}
