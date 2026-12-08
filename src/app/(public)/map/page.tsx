import * as React from "react";
import type { Metadata } from "next";
import { AzerbaijanMapExplorer } from "@/components/map/AzerbaijanMapExplorer";
import { Skeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Azərbaycan İnteraktiv Xəritəsi",
  description:
    "Azərbaycanın bütün 14 iqtisadi rayonu və inzibati rayonları üzrə sahibsiz heyvan elanları, sığınacaqlar və itmiş heyvanlar xəritəsi.",
};

export default function MapPage() {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10">
          <Skeleton className="h-[600px] w-full rounded-[24px]" />
        </div>
      }
    >
      <AzerbaijanMapExplorer />
    </React.Suspense>
  );
}
