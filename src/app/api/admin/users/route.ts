import { NextResponse } from "next/server";
import { z } from "zod";
import { recordAdminAudit, requireAdminUser } from "@/lib/admin/auth";

const blockUserSchema = z.object({
  userId: z.string().uuid(),
  isBlocked: z.boolean(),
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

  const parsed = blockUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Məlumatlar yanlışdır." }, { status: 400 });
  }

  if (parsed.data.userId === auth.user.id) {
    return NextResponse.json(
      { error: "Öz hesabınızı bloklaya bilməzsiniz." },
      { status: 400 }
    );
  }

  const { error } = await auth.supabase
    .from("profiles")
    .update({ is_blocked: parsed.data.isBlocked })
    .eq("id", parsed.data.userId);

  if (error) {
    return NextResponse.json(
      { error: "İstifadəçi statusu yenilənə bilmədi." },
      { status: 500 }
    );
  }

  await recordAdminAudit(
    auth.supabase,
    auth.user.id,
    parsed.data.isBlocked ? "user_blocked" : "user_unblocked",
    "user",
    parsed.data.userId,
    {}
  );

  return NextResponse.json({ ok: true });
}
