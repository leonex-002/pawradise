import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  MAX_ANIMAL_PHOTO_BYTES,
  PhotoValidationError,
  sanitizeAnimalPhoto,
} from "@/lib/media/sanitize-photo";
import { checkRateLimit, rateLimitedResponse } from "@/lib/security/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "upload_photo", 30, 15 * 60 * 1000);
  if (!rl.allowed) return rateLimitedResponse(rl.retryAfterSeconds);

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Şəkil yükləmə xidməti hazırda əlçatan deyil." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Şəkil yükləmək üçün əvvəlcə hesabınıza daxil olun." },
      { status: 401 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Şəkil məlumatları düzgün göndərilməyib." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Yükləmək üçün şəkil faylı seçin." },
      { status: 400 }
    );
  }

  if (file.size > MAX_ANIMAL_PHOTO_BYTES) {
    return NextResponse.json(
      { error: "Şəkil ölçüsü 5 MB-dan çox ola bilməz." },
      { status: 413 }
    );
  }

  try {
    const rawBuffer = Buffer.from(await file.arrayBuffer());
    const sanitized = await sanitizeAnimalPhoto(rawBuffer, file.type);

    const storagePath = `${user.id}/${crypto.randomUUID()}.webp`;
    const { error: uploadError } = await supabase.storage
      .from("animal-photos")
      .upload(storagePath, sanitized.buffer, {
        contentType: sanitized.contentType,
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: "Şəkil yaddaşa yüklənərkən xəta baş verdi. Yenidən yoxlayın." },
        { status: 500 }
      );
    }

    const { data: urlData } = supabase.storage
      .from("animal-photos")
      .getPublicUrl(storagePath);

    return NextResponse.json(
      {
        storagePath,
        publicUrl: urlData.publicUrl,
        width: sanitized.width,
        height: sanitized.height,
        bytes: sanitized.bytes,
        exifStripped: sanitized.exifStripped,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof PhotoValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    return NextResponse.json(
      { error: "Şəkil emal edilərkən gözlənilməz xəta baş verdi." },
      { status: 500 }
    );
  }
}
