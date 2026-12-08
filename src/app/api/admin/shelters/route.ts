import { NextResponse } from "next/server";
import { z } from "zod";
import { recordAdminAudit, requireAdminUser } from "@/lib/admin/auth";

const verifyShelterSchema = z.object({
  id: z.string().uuid(),
  verified: z.boolean(),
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

  const parsed = verifyShelterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Məlumatlar yanlışdır." }, { status: 400 });
  }

  const { data, error } = await auth.supabase
    .from("shelters")
    .update({ verified: parsed.data.verified })
    .eq("id", parsed.data.id)
    .select("id, name, verified")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Sığınacaq statusu yenilənə bilmədi." },
      { status: 500 }
    );
  }

  await recordAdminAudit(
    auth.supabase,
    auth.user.id,
    parsed.data.verified ? "shelter_verified" : "shelter_unverified",
    "shelter",
    parsed.data.id,
    { shelterName: data.name }
  );

  return NextResponse.json({ ok: true, shelter: data });
}
