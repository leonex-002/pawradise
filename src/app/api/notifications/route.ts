import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function PATCH(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Xidmət əlçatan deyil." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "İcazəsiz sorğu." }, { status: 401 });
  }

  let notificationId: string | undefined;
  try {
    const body = (await request.json()) as { id?: string };
    notificationId = body.id;
  } catch {
    // mark all read
  }

  const now = new Date().toISOString();
  const query = supabase
    .from("notifications")
    .update({ read_at: now })
    .eq("user_id", user.id)
    .is("read_at", null);

  if (notificationId) {
    await query.eq("id", notificationId);
  } else {
    await query;
  }

  return NextResponse.json({ ok: true });
}
