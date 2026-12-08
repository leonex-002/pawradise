import type { Metadata } from "next";
import { AiPetMatcher } from "@/components/community/AiPetMatcher";
import { getAllAnimals } from "@/lib/data/animals";

export const metadata: Metadata = {
  title: "Uyğun heyvan tap (AI Pet Matching — Demo)",
  description:
    "Həyat tərzinizə uyğun it, pişik və ya digər ev heyvanını tapmaq üçün qaydaya əsaslanan demo uyğunluq testi.",
};

export default function MatchPage() {
  const animals = getAllAnimals();
  return <AiPetMatcher animals={animals} />;
}
