import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getEconomicRegions } from "@/lib/data/regions";
import { approximateCoordinate } from "@/lib/geo/azerbaijan";
import { checkRateLimit, rateLimitedResponse } from "@/lib/security/rate-limit";

const createLostFoundSchema = z.object({
  listingType: z.enum(["lost", "found"]),
  species: z.enum(["dog", "cat", "bird", "rabbit", "other"]),
  petName: z.string().trim().min(2, "Heyvanın adını qeyd edin.").max(80),
  breed: z.string().trim().max(80).optional().default("Qarışıq cins"),
  colorMarkings: z
    .string()
    .trim()
    .min(5, "Rəng və xüsusi əlamətləri yazın.")
    .max(300),
  regionId: z.string().trim().min(2),
  districtName: z.string().trim().min(2).max(80),
  approxArea: z.string().trim().min(3, "Təxmini ərazini qeyd edin.").max(120),
  lastSeenDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  rewardText: z.string().trim().max(120).optional(),
  contactLabel: z.string().trim().min(5, "Əlaqə məlumatı qeyd edin.").max(120),
});

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "lost_found_post", 15, 60 * 60 * 1000);
  if (!rl.allowed) return rateLimitedResponse(rl.retryAfterSeconds);

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Xidmət əlçatan deyil." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "İtmiş/tapılmış elanı paylaşmaq üçün hesabınıza daxil olun." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Sorğu formatı yanlışdır." }, { status: 400 });
  }

  const parsed = createLostFoundSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Məlumatları yoxlayın." },
      { status: 400 }
    );
  }

  const region = getEconomicRegions().find((r) => r.id === parsed.data.regionId);
  if (!region) {
    return NextResponse.json({ error: "İqtisadi rayon tapılmadı." }, { status: 400 });
  }

  const approx = approximateCoordinate(region.centerLat, region.centerLng);
  const defaultPhoto =
    parsed.data.species === "cat"
      ? "/images/demo/shirin.webp"
      : "/images/demo/pamuq.webp";

  const { data: created, error } = await supabase
    .from("lost_found")
    .insert({
      owner_id: user.id,
      listing_type: parsed.data.listingType,
      species: parsed.data.species,
      pet_name: parsed.data.petName,
      breed: parsed.data.breed,
      color_markings: parsed.data.colorMarkings,
      region_id: parsed.data.regionId,
      district_name: parsed.data.districtName,
      approx_area: parsed.data.approxArea,
      approx_lat: approx.lat,
      approx_lng: approx.lng,
      last_seen_date: parsed.data.lastSeenDate,
      reward_text: parsed.data.rewardText || null,
      status: "open",
      photo_url: defaultPhoto,
      contact_label: parsed.data.contactLabel,
      is_demo: false,
    })
    .select("*")
    .single();

  if (error || !created) {
    return NextResponse.json(
      { error: "Elan saxlanılarkən xəta baş verdi." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, item: created }, { status: 201 });
}
