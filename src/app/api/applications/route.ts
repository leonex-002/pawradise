import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { checkRateLimit, rateLimitedResponse } from "@/lib/security/rate-limit";

const createApplicationSchema = z.object({
  animalId: z.string().uuid().optional(),
  animalSlug: z.string().trim().min(1).optional(),
  fullName: z.string().trim().min(2, "Ad və soyadınızı daxil edin.").max(80),
  contactPhone: z
    .string()
    .trim()
    .min(7, "Əlaqə nömrənizi düzgün daxil edin.")
    .max(30),
  housingType: z.string().trim().min(1).max(40),
  ownershipType: z.string().trim().min(1).max(40),
  landlordPermission: z.boolean().nullable().optional(),
  householdCount: z.coerce.number().int().min(1).max(20).default(1),
  kidsOrOtherPets: z.string().trim().max(200).optional().default(""),
  dailyAloneHours: z.coerce.number().int().min(0).max(24).default(4),
  vetBudgetReady: z.boolean().default(true),
  experience: z.string().trim().max(500).optional().default(""),
  reason: z
    .string()
    .trim()
    .min(10, "Sahiblənmə səbəbinizi ən azı 10 simvolla qeyd edin.")
    .max(1000),
  consentGiven: z.boolean().refine((v) => v, {
    message:
      "Məlumatın elan sahibi ilə paylaşılmasına razılıq verməlisiniz.",
  }),
});

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "applications_post", 15, 60 * 60 * 1000);
  if (!rl.allowed) return rateLimitedResponse(rl.retryAfterSeconds);

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Xidmət hazırda əlçatan deyil." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Sahiblənmə müraciəti göndərmək üçün hesabınıza daxil olun." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Sorğu formatı yanlışdır." }, { status: 400 });
  }

  const parsed = createApplicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Müraciət məlumatlarını yoxlayın.",
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (!data.animalId && !data.animalSlug) {
    return NextResponse.json(
      { error: "Hədəf elan müəyyən edilmədi." },
      { status: 400 }
    );
  }

  const animalLookup = data.animalId
    ? supabase
        .from("animals")
        .select("id, name, owner_id, status")
        .eq("id", data.animalId)
        .maybeSingle()
    : supabase
        .from("animals")
        .select("id, name, owner_id, status")
        .eq("slug", data.animalSlug!)
        .maybeSingle();

  const { data: animal } = await animalLookup;
  if (!animal) {
    return NextResponse.json({ error: "Elan tapılmadı." }, { status: 404 });
  }

  if (animal.owner_id && animal.owner_id === user.id) {
    return NextResponse.json(
      { error: "Öz paylaşdığınız elana müraciət göndərə bilməzsiniz." },
      { status: 400 }
    );
  }

  if (animal.status === "adopted") {
    return NextResponse.json(
      { error: "Bu dostumuz artıq yeni yuvasına qovuşub." },
      { status: 400 }
    );
  }

  const { data: created, error } = await supabase
    .from("adoption_applications")
    .insert({
      animal_id: animal.id,
      applicant_id: user.id,
      animal_owner_id: animal.owner_id,
      full_name: data.fullName,
      contact_phone: data.contactPhone,
      housing_type: data.housingType,
      ownership_type: data.ownershipType,
      landlord_permission: data.landlordPermission ?? null,
      household_count: data.householdCount,
      kids_or_other_pets: data.kidsOrOtherPets,
      daily_alone_hours: data.dailyAloneHours,
      vet_budget_ready: data.vetBudgetReady,
      experience: data.experience,
      reason: data.reason,
      consent_given: true,
      status: "submitted",
    })
    .select("id, status, created_at")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        {
          error:
            "Bu heyvan üçün artıq aktiv müraciətiniz var. Statusunu şəxsi kabinetdən izləyə bilərsiniz.",
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Müraciət göndərilərkən xəta baş verdi." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, application: created }, { status: 201 });
}
