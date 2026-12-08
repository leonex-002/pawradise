import { NextResponse } from "next/server";
import { z } from "zod";
import { recordAdminAudit, requireAdminUser } from "@/lib/admin/auth";

const confirmSchema = z.object({
  confirmation: z.literal("DEMO SİL"),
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

  const parsed = confirmSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Təsdiq üçün dəqiq "DEMO SİL" yazın.' },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();

  await Promise.all([
    auth.supabase
      .from("animals")
      .update({ deleted_at: now })
      .eq("is_demo", true)
      .is("deleted_at", null),
    auth.supabase
      .from("shelters")
      .update({ deleted_at: now })
      .eq("is_demo", true)
      .is("deleted_at", null),
    auth.supabase
      .from("lost_found")
      .update({ deleted_at: now })
      .eq("is_demo", true)
      .is("deleted_at", null),
    auth.supabase
      .from("success_stories")
      .update({ deleted_at: now })
      .eq("is_demo", true)
      .is("deleted_at", null),
    auth.supabase
      .from("donation_campaigns")
      .update({ active: false })
      .eq("is_demo", true),
  ]);

  await recordAdminAudit(
    auth.supabase,
    auth.user.id,
    "demo_data_purged",
    "system",
    null,
    { purgedAt: now }
  );

  return NextResponse.json({ ok: true });
}
