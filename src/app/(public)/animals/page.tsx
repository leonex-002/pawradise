import * as React from "react";
import type { Metadata } from "next";
import { AnimalsDirectory } from "@/components/animals/AnimalsDirectory";
import { AnimalCardSkeleton } from "@/components/ui/Skeleton";
import { fetchPublishedAnimals } from "@/lib/data/supabase-animals";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Heyvanlar — Sahiblənmə elanları",
  description:
    "Azərbaycanın 14 iqtisadi rayonu üzrə sahibləndirilə bilən it, pişik və digər heyvan elanlarını axtarın və filtrləyin.",
};

export default async function AnimalsPage() {
  const { items } = await fetchPublishedAnimals();

  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimalCardSkeleton />
          <AnimalCardSkeleton />
          <AnimalCardSkeleton />
        </div>
      }
    >
      <AnimalsDirectory initialAnimals={items} />
    </React.Suspense>
  );
}
