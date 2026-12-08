import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { checkRateLimit, rateLimitedResponse } from "@/lib/security/rate-limit";

const emergencySchema = z.object({
  regionId: z.string().trim().min(2, "İqtisadi rayonu seçin."),
  districtId: z.string().trim().min(2, "İnzibati rayonu seçin."),
  contactPhone: z
    .string()
    .trim()
    .min(6, "Əlaqə nömrənizi qeyd edin.")
    .max(30),
  condition: z.string().trim().min(2, "Heyvanın vəziyyətini seçin.").max(80),
  details: z
    .string()
    .trim()
    .min(5, "Vəziyyət və təxmini yer haqqında məlumat yazın.")
    .max(1000),
  website: z.string().max(0).optional().default(""),
});

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "emergency_post", 10, 30 * 60 * 1000);
  if (!rl.allowed) return rateLimitedResponse(rl.retryAfterSeconds);

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Xidmət hazırda əlçatan deyil." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Sorğu formatı yanlışdır." }, { status: 400 });
  }

  const parsed = emergencySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Form məlumatlarını yoxlayın." },
      { status: 400 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("emergency_requests").insert({
    reporter_id: user?.id ?? null,
    region_id: parsed.data.regionId,
    district_id: parsed.data.districtId,
    contact_phone: parsed.data.contactPhone,
    condition: parsed.data.condition,
    details: parsed.data.details,
    status: "open",
  });

  if (error) {
    return NextResponse.json(
      { error: "Təcili bildiriş göndərilərkən xəta baş verdi." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
