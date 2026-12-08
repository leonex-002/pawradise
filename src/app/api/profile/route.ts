import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Ad və soyad ən azı 2 simvol olmalıdır.").max(80),
  phone: z.string().trim().max(30).optional().default(""),
  regionId: z.string().trim().max(60).optional().nullable(),
  districtId: z.string().trim().max(80).optional().nullable(),
  bio: z.string().trim().max(400).optional().default(""),
  showPhonePublicly: z.boolean().default(false),
  showEmailPublicly: z.boolean().default(false),
});

export async function PATCH(request: Request) {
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
    return NextResponse.json({ error: "İcazəsiz sorğu." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Sorğu formatı yanlışdır." }, { status: 400 });
  }

  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Profil məlumatları yanlışdır." },
      { status: 400 }
    );
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone || null,
      region_id: parsed.data.regionId || null,
      district_id: parsed.data.districtId || null,
      bio: parsed.data.bio || null,
      show_phone_publicly: parsed.data.showPhonePublicly,
      show_email_publicly: parsed.data.showEmailPublicly,
    })
    .eq("id", user.id);

  if (error) {
    return NextResponse.json(
      { error: "Profil yenilənərkən xəta baş verdi." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
