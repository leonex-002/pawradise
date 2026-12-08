import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createAnimalSchema } from "@/lib/validators/animal";
import {
  approximateCoordinate,
  isWithinAzerbaijanBbox,
} from "@/lib/geo/azerbaijan";
import { checkRateLimit, rateLimitedResponse } from "@/lib/security/rate-limit";

const DAILY_LISTING_LIMIT = 10;

function makeAzSlug(name: string): string {
  const base = name
    .toLocaleLowerCase("az")
    .replaceAll("ə", "e")
    .replaceAll("ı", "i")
    .replaceAll("ö", "o")
    .replaceAll("ü", "u")
    .replaceAll("ç", "c")
    .replaceAll("ş", "s")
    .replaceAll("ğ", "g")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

  const suffix = crypto.randomBytes(3).toString("hex");
  return `${base || "heyvan"}-${suffix}`;
}

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "animals_post", 15, 60 * 60 * 1000);
  if (!rl.allowed) return rateLimitedResponse(rl.retryAfterSeconds);

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Verilənlər bazası hazırda əlçatan deyil." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Elan paylaşmaq üçün əvvəlcə hesabınıza daxil olun." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Sorğu formatı düzgün deyil." },
      { status: 400 }
    );
  }

  const parsed = createAnimalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Elan məlumatlarında xəta var.",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Server tərəfində Azərbaycan sərhədi yoxlaması (+ PostGIS trigger dəqiq poliqon yoxlaması edir)
  if (!isWithinAzerbaijanBbox(data.approxLat, data.approxLng)) {
    return NextResponse.json(
      {
        error:
          "Seçilən koordinat Azərbaycan Respublikasının sərhədləri daxilində olmalıdır.",
      },
      { status: 400 }
    );
  }

  // Gündəlik anti-spam elan limiti
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count: recentCount } = await supabase
    .from("animals")
    .select("id", { count: "exact", head: true })
    .eq("owner_id", user.id)
    .gte("created_at", since);

  if ((recentCount ?? 0) >= DAILY_LISTING_LIMIT) {
    return NextResponse.json(
      {
        error:
          "Son 24 saat ərzində maksimum elan limitinə çatdınız. Zəhmət olmasa sabah yenidən cəhd edin.",
      },
      { status: 429 }
    );
  }

  const approx = approximateCoordinate(data.approxLat, data.approxLng);
  const slug = makeAzSlug(data.name);
  const displayName =
    typeof user.user_metadata?.full_name === "string" &&
    user.user_metadata.full_name.trim().length > 0
      ? user.user_metadata.full_name.trim()
      : user.email?.split("@")[0] ?? "Pawradise İstifadəçisi";

  const { data: insertedAnimal, error: insertError } = await supabase
    .from("animals")
    .insert({
      slug,
      owner_id: user.id,
      owner_display_name: displayName,
      owner_role: "individual",
      name: data.name,
      species: data.species,
      breed: data.breed,
      age_months: data.ageMonths,
      age_label: data.ageLabel,
      gender: data.gender,
      size: data.size,
      region_id: data.regionId,
      district_id: data.districtId,
      approx_lat: approx.lat,
      approx_lng: approx.lng,
      status: "pending",
      description: data.description,
      rescue_story: data.rescueStory,
      traits: data.traits,
      apartment_friendly: data.apartmentFriendly,
      beginner_friendly: data.beginnerFriendly,
      energy_level: data.energyLevel,
      monthly_budget_level: data.monthlyBudgetLevel,
      hypoallergenic_friendly: data.hypoallergenicFriendly,
      is_demo: false,
    })
    .select("id, slug, status")
    .single();

  if (insertError || !insertedAnimal) {
    return NextResponse.json(
      {
        error:
          "Elan yadda saxlanılarkən xəta baş verdi. Seçdiyiniz rayon və məlumatları yoxlayın.",
      },
      { status: 500 }
    );
  }

  // Şəkilləri əlavə et
  const hasPrimary = data.photos.some((p) => p.isPrimary);
  const photoRows = data.photos.map((photo, index) => ({
    animal_id: insertedAnimal.id,
    storage_path: photo.storagePath,
    public_url: photo.publicUrl,
    alt_text: photo.altText || `${data.name} — Pawradise elanı`,
    is_primary: hasPrimary ? photo.isPrimary : index === 0,
    sort_order: index,
  }));

  await supabase.from("animal_photos").insert(photoRows);

  // Sağlamlıq blokunu əlavə et
  await supabase.from("animal_health").insert({
    animal_id: insertedAnimal.id,
    vaccinated: data.vaccinated,
    sterilized: data.sterilized,
    microchipped: data.microchipped,
    parasite_treated: data.parasiteTreated,
    health_summary: data.healthSummary,
    special_needs: data.specialNeeds || null,
  });

  // Sahibə bildiriş yarat
  await supabase.from("notifications").insert({
    user_id: user.id,
    kind: "listing_submitted",
    title: `"${data.name}" elanı yoxlanışa göndərildi`,
    body: "Elanınız moderasiya təsdiqindən sonra ictimai siyahıda görünəcək.",
    href: "/dashboard",
  });

  return NextResponse.json(
    {
      ok: true,
      id: insertedAnimal.id,
      slug: insertedAnimal.slug,
      status: insertedAnimal.status,
    },
    { status: 201 }
  );
}
