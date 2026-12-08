import { NextResponse } from "next/server";
import { z } from "zod";
import { recordAdminAudit, requireAdminUser } from "@/lib/admin/auth";

const createBreedSchema = z.object({
  speciesId: z.enum(["dog", "cat", "bird", "rabbit", "other"]),
  nameAz: z.string().trim().min(2, "Cins adı ən azı 2 simvol olmalıdır.").max(80),
});

export async function POST(request: Request) {
  const auth = await requireAdminUser();
  if (!auth) {
    return NextResponse.json({ error: "Giriş qadağandır." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Sorğu formatı yanlışdır." }, { status: 400 });
  }

  const parsed = createBreedSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Cins məlumatı yanlışdır." },
      { status: 400 }
    );
  }

  const { data, error } = await auth.supabase
    .from("breeds")
    .insert({
      species_id: parsed.data.speciesId,
      name_az: parsed.data.nameAz,
    })
    .select("id, species_id, name_az")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Cins əlavə edilə bilmədi (artıq mövcud ola bilər)." },
      { status: 409 }
    );
  }

  await recordAdminAudit(auth.supabase, auth.user.id, "breed_created", "breed", data.id, {
    speciesId: data.species_id,
    nameAz: data.name_az,
  });

  return NextResponse.json({ ok: true, breed: data }, { status: 201 });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminUser();
  if (!auth) {
    return NextResponse.json({ error: "Giriş qadağandır." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Cins ID-si tələb olunur." }, { status: 400 });
  }

  const { error } = await auth.supabase.from("breeds").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: "Cins silinə bilmədi." }, { status: 500 });
  }

  await recordAdminAudit(auth.supabase, auth.user.id, "breed_deleted", "breed", id, {});
  return NextResponse.json({ ok: true });
}
