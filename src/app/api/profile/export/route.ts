import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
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

  const [profileRes, animalsRes, favoritesRes, applicationsRes, notificationsRes] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      supabase
        .from("animals")
        .select("id, slug, name, species, breed, status, region_id, district_id, created_at")
        .eq("owner_id", user.id)
        .is("deleted_at", null),
      supabase
        .from("favorites")
        .select("animal_id, created_at")
        .eq("user_id", user.id),
      supabase
        .from("adoption_applications")
        .select("id, animal_id, status, created_at")
        .or(`applicant_id.eq.${user.id},animal_owner_id.eq.${user.id}`),
      supabase
        .from("notifications")
        .select("id, kind, title, body, read_at, created_at")
        .eq("user_id", user.id),
    ]);

  const exportPayload = {
    exportedAt: new Date().toISOString(),
    service: "Pawradise",
    account: {
      id: user.id,
      email: user.email,
      createdAt: user.created_at,
    },
    profile: profileRes.data ?? null,
    listings: animalsRes.data ?? [],
    favorites: favoritesRes.data ?? [],
    applications: applicationsRes.data ?? [],
    notifications: notificationsRes.data ?? [],
  };

  return new NextResponse(JSON.stringify(exportPayload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="pawradise-melumatlarim.json"',
      "Cache-Control": "no-store",
    },
  });
}
