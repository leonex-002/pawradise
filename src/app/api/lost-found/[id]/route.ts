import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(_request: Request, context: RouteContext) {
  const { id } = await context.params;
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

  const { error } = await supabase
    .from("lost_found")
    .update({ status: "reunited" })
    .eq("id", id)
    .eq("owner_id", user.id);

  if (error) {
    return NextResponse.json(
      { error: "Statusu yeniləmək mümkün olmadı." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, status: "reunited" });
}
