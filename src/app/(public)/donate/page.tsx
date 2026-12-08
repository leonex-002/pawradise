import type { Metadata } from "next";
import { DonateDemoView } from "@/components/community/DonateDemoView";
import { getDonationCampaigns } from "@/lib/data/community";

export const metadata: Metadata = {
  title: "Dəstək ol (İanə — Demo rejim)",
  description:
    "Azərbaycan heyvan sığınacaqları və xilasetmə fondları üçün şəffaf demo ianə kampaniyaları.",
};

export default function DonatePage() {
  const campaigns = getDonationCampaigns();
  return <DonateDemoView campaigns={campaigns} />;
}
