import type { Metadata } from "next";
import { LostFoundBoard } from "@/components/community/LostFoundBoard";
import {
  getLostFoundListings,
  getPotentialLostFoundMatches,
} from "@/lib/data/community";

export const metadata: Metadata = {
  title: "İtmiş və tapılmış heyvanlar",
  description:
    "Azərbaycan üzrə itmiş və tapılmış heyvan elanları və avtomatik uyğunluq təklifləri.",
};

export default function LostFoundPage() {
  const items = getLostFoundListings();
  const matches = getPotentialLostFoundMatches();

  return <LostFoundBoard initialItems={items} matches={matches} />;
}
