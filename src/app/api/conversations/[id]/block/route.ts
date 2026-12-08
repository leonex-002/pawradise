import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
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

  let block = true;
  try {
    const body = (await request.json()) as { block?: boolean };
    if (typeof body.block === "boolean") block = body.block;
  } catch {
    // default block = true
  }

  const { error } = await supabase
    .from("conversations")
    .update({ blocked_by: block ? user.id : null })
    .eq("id", id);

  if (error) {
    return NextResponse.json(
      { error: "Söhbət statusunu dəyişmək mümkün olmadı." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, blockedBy: block ? user.id : null });
}
