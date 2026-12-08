import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const configured = isSupabaseConfigured();

  if (!configured) {
    return NextResponse.json({
      ok: true,
      service: "pawradise",
      databaseMode: "mock_fallback",
      connected: false,
      timestamp: new Date().toISOString(),
    });
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({
        ok: true,
        service: "pawradise",
        databaseMode: "mock_fallback",
        connected: false,
        timestamp: new Date().toISOString(),
      });
    }

    const [regionsRes, animalsRes] = await Promise.all([
      supabase.from("regions").select("id", { count: "exact", head: true }),
      supabase
        .from("animals")
        .select("id", { count: "exact", head: true })
        .in("status", ["available", "urgent", "foster", "adopted"])
        .is("deleted_at", null),
    ]);

    const connected = !regionsRes.error && !animalsRes.error;

    return NextResponse.json({
      ok: true,
      service: "pawradise",
      databaseMode: "supabase",
      connected,
      counts: connected
        ? {
            regions: regionsRes.count ?? 0,
            publishedAnimals: animalsRes.count ?? 0,
          }
        : undefined,
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({
      ok: true,
      service: "pawradise",
      databaseMode: "supabase",
      connected: false,
      timestamp: new Date().toISOString(),
    });
  }
}
