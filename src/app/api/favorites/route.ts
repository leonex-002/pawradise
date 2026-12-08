import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const toggleFavoriteSchema = z.object({
  animalId: z.string().uuid("Etibarsız elan ID-si."),
});

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ ids: [] });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ ids: [] });
  }

  const { data } = await supabase
    .from("favorites")
    .select("animal_id")
    .eq("user_id", user.id);

  return NextResponse.json({
    ids: (data ?? []).map((row) => String(row.animal_id)),
  });
}

export async function POST(request: Request) {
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
      { error: "Sevimlilərə əlavə etmək üçün hesabınıza daxil olun." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Sorğu formatı yanlışdır." }, { status: 400 });
  }

  const parsed = toggleFavoriteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Yanlış elan ID-si." },
      { status: 400 }
    );
  }

  const { animalId } = parsed.data;

  const { data: existing } = await supabase
    .from("favorites")
    .select("id")
    .eq("user_id", user.id)
    .eq("animal_id", animalId)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("favorites")
      .delete()
      .eq("id", existing.id)
      .eq("user_id", user.id);

    return NextResponse.json({ ok: true, favorited: false });
  }

  const { error } = await supabase.from("favorites").insert({
    user_id: user.id,
    animal_id: animalId,
  });

  if (error) {
    return NextResponse.json(
      { error: "Sevimlilərə əlavə etmək mümkün olmadı." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, favorited: true });
}
