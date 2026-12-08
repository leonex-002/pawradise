import type { MetadataRoute } from "next";
import { getAllAnimals } from "@/lib/data/animals";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://pawradise.az"
).replace(/\/+$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes = [
    { path: "", priority: 1.0, changeFrequency: "daily" as const },
    { path: "/animals", priority: 0.95, changeFrequency: "hourly" as const },
    { path: "/map", priority: 0.9, changeFrequency: "daily" as const },
    { path: "/post-listing", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/shelters", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/lost-found", priority: 0.85, changeFrequency: "daily" as const },
    { path: "/emergency", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/stories", priority: 0.75, changeFrequency: "weekly" as const },
    { path: "/match", priority: 0.75, changeFrequency: "monthly" as const },
    { path: "/donate", priority: 0.7, changeFrequency: "weekly" as const },
    { path: "/about", priority: 0.6, changeFrequency: "monthly" as const },
    { path: "/rules", priority: 0.5, changeFrequency: "monthly" as const },
    { path: "/privacy", priority: 0.4, changeFrequency: "monthly" as const },
    { path: "/terms", priority: 0.4, changeFrequency: "monthly" as const },
  ];

  const animalEntries: MetadataRoute.Sitemap = getAllAnimals().map((animal) => ({
    url: `${SITE_URL}/animals/${animal.slug}`,
    lastModified: new Date(animal.createdAt),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [
    ...staticRoutes.map((route) => ({
      url: `${SITE_URL}${route.path}`,
      lastModified: now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...animalEntries,
  ];
}
