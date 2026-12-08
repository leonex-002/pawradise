import { NextResponse } from "next/server";
import { z } from "zod";
import { recordAdminAudit, requireAdminUser } from "@/lib/admin/auth";

const moderateAnimalSchema = z.object({
  id: z.string().uuid(),
  action: z.enum(["approve", "urgent", "reject", "soft_delete"]),
  note: z.string().trim().max(300).optional(),
});

export async function PATCH(request: Request) {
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

  const parsed = moderateAnimalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Yanlış moderasiya əməliyyatı." }, { status: 400 });
  }

  const { id, action, note } = parsed.data;
  const updates: Record<string, unknown> = {};

  if (action === "approve") updates.status = "available";
  else if (action === "urgent") updates.status = "urgent";
  else if (action === "reject") updates.status = "rejected";
  else if (action === "soft_delete") updates.deleted_at = new Date().toISOString();

  const { data, error } = await auth.supabase
    .from("animals")
    .update(updates)
    .eq("id", id)
    .select("id, name, status")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Elan statusu yenilənə bilmədi." },
      { status: 500 }
    );
  }

  await recordAdminAudit(auth.supabase, auth.user.id, `animal_${action}`, "animal", id, {
    animalName: data.name,
    newStatus: data.status,
    note: note || null,
  });

  return NextResponse.json({ ok: true, animal: data });
}
