import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { checkRateLimit, rateLimitedResponse } from "@/lib/security/rate-limit";

const sendMessageSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Boş mesaj göndərilə bilməz.")
    .max(2000, "Mesaj 2000 simvoldan uzun ola bilməz."),
});

// Sadə anti-spam / təhqir qoruması
const BLOCKED_SPAM_PATTERNS = [
  /bit\.ly\/|tinyurl\.com\/|t\.me\/joinchat/i,
  /kripto\s*qazanc|pul\s*qazan\s*tez|kazino\s*bonus/i,
];

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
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

  const { data: messages, error } = await supabase
    .from("messages")
    .select("id, conversation_id, sender_id, body, read_at, created_at")
    .eq("conversation_id", id)
    .order("created_at", { ascending: true })
    .limit(200);

  if (error) {
    return NextResponse.json(
      { error: "Mesajlar yüklənə bilmədi." },
      { status: 500 }
    );
  }

  // Qarşı tərəfdən gələn oxunmamış mesajları oxunmuş et
  await supabase
    .from("messages")
    .update({ read_at: new Date().toISOString() })
    .eq("conversation_id", id)
    .neq("sender_id", user.id)
    .is("read_at", null);

  return NextResponse.json({
    ok: true,
    messages: messages ?? [],
  });
}

export async function POST(request: Request, context: RouteContext) {
  const rl = checkRateLimit(request, "messages_post", 40, 60 * 1000);
  if (!rl.allowed) return rateLimitedResponse(rl.retryAfterSeconds);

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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Sorğu formatı yanlışdır." }, { status: 400 });
  }

  const parsed = sendMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Mesaj yanlışdır." },
      { status: 400 }
    );
  }

  if (BLOCKED_SPAM_PATTERNS.some((pattern) => pattern.test(parsed.data.body))) {
    return NextResponse.json(
      { error: "Mesaj spam və ya icazəsiz link filtrinə düşdü." },
      { status: 400 }
    );
  }

  const { data: inserted, error } = await supabase
    .from("messages")
    .insert({
      conversation_id: id,
      sender_id: user.id,
      body: parsed.data.body,
    })
    .select("id, conversation_id, sender_id, body, read_at, created_at")
    .single();

  if (error || !inserted) {
    return NextResponse.json(
      {
        error:
          "Mesaj göndərilə bilmədi (söhbət bloklanmış və ya bağlanmış ola bilər).",
      },
      { status: 403 }
    );
  }

  return NextResponse.json({ ok: true, message: inserted }, { status: 201 });
}
