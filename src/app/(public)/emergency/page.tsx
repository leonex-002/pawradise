import type { Metadata } from "next";
import { EmergencyRescueForm } from "@/components/community/EmergencyRescueForm";
import { getShelters } from "@/lib/data/community";

export const metadata: Metadata = {
  title: "Təcili xilasetmə",
  description:
    "Azərbaycan üzrə zədəli və ya təhlükədə olan sahibsiz heyvanlar üçün təcili xilasetmə bildirişi.",
};

export default function EmergencyPage() {
  const shelters = getShelters();
  return <EmergencyRescueForm shelters={shelters} />;
}
