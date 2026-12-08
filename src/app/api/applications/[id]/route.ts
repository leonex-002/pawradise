import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const updateApplicationSchema = z.object({
  status: z.enum(["under_review", "accepted", "rejected", "withdrawn"]),
  rejectionReason: z.string().trim().max(400).optional(),
  meetingPlan: z.string().trim().max(400).optional(),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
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
    return NextResponse.json({ error: "İcazəsiz sorğu." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Sorğu formatı yanlışdır." }, { status: 400 });
  }

  const parsed = updateApplicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Yanlış müraciət statusu." },
      { status: 400 }
    );
  }

  const { data: app } = await supabase
    .from("adoption_applications")
    .select("id, animal_id, applicant_id, animal_owner_id, status")
    .eq("id", id)
    .maybeSingle();

  if (!app) {
    return NextResponse.json({ error: "Müraciət tapılmadı." }, { status: 404 });
  }

  const isApplicant = app.applicant_id === user.id;
  const isOwner = app.animal_owner_id === user.id;

  if (!isApplicant && !isOwner) {
    return NextResponse.json({ error: "Bu əməliyyata icazəniz yoxdur." }, { status: 403 });
  }

  const nextStatus = parsed.data.status;

  if (nextStatus === "withdrawn" && !isApplicant) {
    return NextResponse.json(
      { error: "Yalnız müraciətçi öz müraciətini geri çəkə bilər." },
      { status: 403 }
    );
  }

  if (nextStatus !== "withdrawn" && !isOwner) {
    return NextResponse.json(
      { error: "Yalnız elan sahibi müraciət statusunu dəyişə bilər." },
      { status: 403 }
    );
  }

  const { data: updated, error } = await supabase
    .from("adoption_applications")
    .update({
      status: nextStatus,
      rejection_reason:
        nextStatus === "rejected"
          ? parsed.data.rejectionReason ||
            "Hazırda heyvan üçün daha uyğun yaşayış şəraiti seçildi. Marağınız üçün təşəkkür edirik."
          : null,
      meeting_plan:
        nextStatus === "accepted" ? parsed.data.meetingPlan || null : null,
    })
    .eq("id", id)
    .select("id, status, rejection_reason, meeting_plan")
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { error: "Müraciət statusunu yeniləmək mümkün olmadı." },
      { status: 500 }
    );
  }

  // Qəbul edildikdə tərəflər arasında söhbət otağı avtomatik açılır
  let conversationId: string | null = null;
  if (
    nextStatus === "accepted" &&
    app.animal_owner_id &&
    app.applicant_id &&
    app.animal_owner_id !== app.applicant_id
  ) {
    const { data: existingConv } = await supabase
      .from("conversations")
      .select("id")
      .eq("animal_id", app.animal_id)
      .or(
        `and(participant_a.eq.${app.animal_owner_id},participant_b.eq.${app.applicant_id}),and(participant_a.eq.${app.applicant_id},participant_b.eq.${app.animal_owner_id})`
      )
      .maybeSingle();

    if (existingConv) {
      conversationId = existingConv.id;
    } else {
      const { data: newConv } = await supabase
        .from("conversations")
        .insert({
          animal_id: app.animal_id,
          participant_a: app.animal_owner_id,
          participant_b: app.applicant_id,
        })
        .select("id")
        .single();
      conversationId = newConv?.id ?? null;
    }
  }

  return NextResponse.json({
    ok: true,
    application: updated,
    conversationId,
  });
}
