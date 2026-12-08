import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { checkRateLimit, rateLimitedResponse } from "@/lib/security/rate-limit";

const reportSchema = z.object({
  targetType: z.enum(["animal", "user", "message", "shelter"]),
  targetId: z.string().uuid().optional(),
  targetSlug: z.string().trim().min(1).optional(),
  reason: z.string().trim().min(2).max(80),
  comment: z.string().trim().max(500).optional().default(""),
});

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "reports_post", 10, 60 * 60 * 1000);
  if (!rl.allowed) return rateLimitedResponse(rl.retryAfterSeconds);

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Xidmət hazırda əlçatan deyil." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Şikayət göndərmək üçün hesabınıza daxil olun." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Sorğu formatı yanlışdır." }, { status: 400 });
  }

  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Şikayət məlumatlarını düzgün doldurun." },
      { status: 400 }
    );
  }

  let resolvedTargetId = parsed.data.targetId;
  if (!resolvedTargetId && parsed.data.targetType === "animal" && parsed.data.targetSlug) {
    const { data: animal } = await supabase
      .from("animals")
      .select("id")
      .eq("slug", parsed.data.targetSlug)
      .maybeSingle();
    resolvedTargetId = animal?.id;
  }

  if (!resolvedTargetId) {
    return NextResponse.json(
      { error: "Şikayət edilən obyekt tapılmadı." },
      { status: 404 }
    );
  }

  const { error } = await supabase.from("reports").insert({
    reporter_id: user.id,
    target_type: parsed.data.targetType,
    target_id: resolvedTargetId,
    reason: parsed.data.reason,
    comment: parsed.data.comment,
  });

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "Bu elan barədə artıq şikayət göndərmisiniz." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Şikayət göndərilə bilmədi." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
