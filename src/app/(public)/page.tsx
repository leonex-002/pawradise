import { HomeExperience } from "@/components/home/HomeExperience";
import {
  getHomeCategories,
  getHomeSuccessStories,
  getRecentFeaturedAnimals,
  getUrgentFeaturedAnimals,
} from "@/lib/data/home";

export default function HomePage() {
  const categories = getHomeCategories();
  const urgentAnimals = getUrgentFeaturedAnimals();
  const recentAnimals = getRecentFeaturedAnimals();
  const stories = getHomeSuccessStories();

  return (
    <HomeExperience
      categories={categories}
      urgentAnimals={urgentAnimals}
      recentAnimals={recentAnimals}
      stories={stories}
    />
  );
}
