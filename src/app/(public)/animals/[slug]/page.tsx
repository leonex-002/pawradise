import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnimalProfileView } from "@/components/animals/AnimalProfileView";
import {
  getAllAnimals,
  getAnimalBySlug,
  getSimilarAnimals,
} from "@/lib/data/animals";

interface AnimalPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllAnimals().map((animal) => ({
    slug: animal.slug,
  }));
}

export async function generateMetadata({
  params,
}: AnimalPageProps): Promise<Metadata> {
  const { slug } = await params;
  const animal = getAnimalBySlug(slug);
  if (!animal) {
    return { title: "Elan tapılmadı" };
  }

  return {
    title: `${animal.name} (${animal.regionName}) — Sahiblənmə elanı`,
    description: animal.description,
  };
}

export default async function AnimalDetailPage({ params }: AnimalPageProps) {
  const { slug } = await params;
  const animal = getAnimalBySlug(slug);

  if (!animal) {
    notFound();
  }

  const similarAnimals = getSimilarAnimals(animal, 3);
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://pawradise.az"
  ).replace(/\/+$/, "");

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Ana səhifə",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Heyvanlar",
        item: `${siteUrl}/animals`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: animal.name,
        item: `${siteUrl}/animals/${animal.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <AnimalProfileView animal={animal} similarAnimals={similarAnimals} />
    </>
  );
}
