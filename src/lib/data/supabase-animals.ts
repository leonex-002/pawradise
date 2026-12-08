import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getAllAnimals } from "@/lib/data/animals";
import { getEconomicRegions } from "@/lib/data/regions";
import type { AnimalProfile } from "@/types/animal";

/**
 * Hibrid məlumat qatı:
 * - NEXT_PUBLIC_SUPABASE_URL və ANON_KEY konfiqurasiya olunubsa canlı Supabase-dən oxuyur
 * - Hələ qoşulmayıbsa, təsdiqlənmiş mock bazadan problemsiz işləyir
 */
export async function fetchPublishedAnimals(): Promise<{
  source: "supabase" | "mock";
  items: AnimalProfile[];
}> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { source: "mock", items: getAllAnimals() };
  }

  const { data, error } = await supabase
    .from("animals")
    .select(
      `
      id, slug, owner_display_name, owner_role, name, species, breed,
      age_months, age_label, gender, size, region_id, district_id,
      approx_lat, approx_lng, status, description, rescue_story, traits,
      apartment_friendly, beginner_friendly, energy_level, monthly_budget_level,
      hypoallergenic_friendly, is_demo, created_at,
      animal_photos (public_url, alt_text, is_primary, sort_order),
      animal_health (vaccinated, sterilized, microchipped, parasite_treated, vaccines, health_summary, special_needs)
    `
    )
    .in("status", ["available", "urgent", "foster", "adopted"])
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (error || !data || data.length === 0) {
    return { source: "mock", items: getAllAnimals() };
  }

  const regions = getEconomicRegions();

  const mapped: AnimalProfile[] = data.map((row) => {
    const region = regions.find((r) => r.id === row.region_id);
    const district = region?.districts.find((d) => d.id === row.district_id);
    const photosRaw = Array.isArray(row.animal_photos) ? row.animal_photos : [];
    const primaryPhoto =
      photosRaw.find((p) => p.is_primary) ??
      photosRaw[0] ?? {
        public_url: "/images/demo/pamuq.webp",
        alt_text: `${row.name} — Pawradise`,
      };
    const healthRaw = Array.isArray(row.animal_health)
      ? row.animal_health[0]
      : row.animal_health;

    const ageMonths = Number(row.age_months ?? 12);
    const ageGroup: AnimalProfile["ageGroup"] =
      ageMonths <= 12
        ? "baby"
        : ageMonths <= 36
          ? "young"
          : ageMonths <= 96
            ? "adult"
            : "senior";

    return {
      id: String(row.id),
      slug: String(row.slug),
      name: String(row.name),
      species: row.species as AnimalProfile["species"],
      breed: String(row.breed),
      ageMonths,
      ageGroup,
      ageLabel: String(row.age_label),
      gender: row.gender as AnimalProfile["gender"],
      size: row.size as AnimalProfile["size"],
      regionId: String(row.region_id),
      regionName: region?.name ?? "Azərbaycan",
      districtId: String(row.district_id),
      districtName: district?.name ?? "",
      approxLat: Number(row.approx_lat),
      approxLng: Number(row.approx_lng),
      status: row.status as AnimalProfile["status"],
      vaccinated: Boolean(healthRaw?.vaccinated),
      healthSummary: String(healthRaw?.health_summary ?? row.description),
      photoUrl: String(primaryPhoto.public_url),
      photoAlt: String(primaryPhoto.alt_text || row.name),
      gallery: photosRaw.map((p) => ({
        url: String(p.public_url),
        alt: String(p.alt_text || row.name),
      })),
      description: String(row.description),
      rescueStory: String(row.rescue_story ?? ""),
      traits: (Array.isArray(row.traits)
        ? row.traits
        : []) as AnimalProfile["traits"],
      health: {
        vaccinated: Boolean(healthRaw?.vaccinated),
        sterilized: Boolean(healthRaw?.sterilized),
        microchipped: Boolean(healthRaw?.microchipped),
        parasiteTreated: Boolean(healthRaw?.parasite_treated),
        vaccines: Array.isArray(healthRaw?.vaccines)
          ? (healthRaw.vaccines as Array<{ name: string; date: string }>)
          : [],
        specialNeeds: healthRaw?.special_needs
          ? String(healthRaw.special_needs)
          : undefined,
      },
      owner: {
        name: String(row.owner_display_name ?? "Pawradise İstifadəçisi"),
        role: (row.owner_role as AnimalProfile["owner"]["role"]) ?? "individual",
        verified: true,
        demoPhone: "+994 00 000 00 00",
        demoEmail: "demo@pawradise.example",
        allowPublicContact: false,
      },
      apartmentFriendly: Boolean(row.apartment_friendly),
      beginnerFriendly: Boolean(row.beginner_friendly),
      energyLevel:
        (row.energy_level as AnimalProfile["energyLevel"]) ?? "medium",
      monthlyBudgetLevel:
        (row.monthly_budget_level as AnimalProfile["monthlyBudgetLevel"]) ??
        "medium",
      hypoallergenicFriendly: Boolean(row.hypoallergenic_friendly),
      isDemo: Boolean(row.is_demo),
      createdAt: String(row.created_at).slice(0, 10),
    };
  });

  return { source: "supabase", items: mapped };
}
