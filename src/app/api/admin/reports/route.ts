import { NextResponse } from "next/server";
import { z } from "zod";
import { recordAdminAudit, requireAdminUser } from "@/lib/admin/auth";

const resolveReportSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["resolved", "dismissed"]),
  note: z.string().trim().max(400).optional().default(""),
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

  const parsed = resolveReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Məlumatlar yanlışdır." }, { status: 400 });
  }

  const { error } = await auth.supabase
    .from("reports")
    .update({
      status: parsed.data.status,
      moderator_note: parsed.data.note,
      resolved_by: auth.user.id,
    })
    .eq("id", parsed.data.id);

  if (error) {
    return NextResponse.json(
      { error: "Şikayət yenilənə bilmədi." },
      { status: 500 }
    );
  }

  await recordAdminAudit(
    auth.supabase,
    auth.user.id,
    `report_${parsed.data.status}`,
    "report",
    parsed.data.id,
    { note: parsed.data.note }
  );

  return NextResponse.json({ ok: true });
}
