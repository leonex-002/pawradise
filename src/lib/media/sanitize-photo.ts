import sharp from "sharp";
import {
  MAX_ANIMAL_PHOTO_BYTES,
  MAX_ANIMAL_PHOTOS_PER_LISTING,
} from "@/lib/media/constants";

export { MAX_ANIMAL_PHOTO_BYTES, MAX_ANIMAL_PHOTOS_PER_LISTING };

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export type DetectedImageFormat = "jpeg" | "png" | "webp";

export interface SanitizedPhotoResult {
  buffer: Buffer;
  contentType: "image/webp";
  width: number;
  height: number;
  bytes: number;
  exifStripped: true;
}

export class PhotoValidationError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 400
  ) {
    super(message);
    this.name = "PhotoValidationError";
  }
}

/**
 * Faylın həqiqi magic bytes imzasını yoxlayır (MIME spoofing və SVG hücumlarına qarşı).
 */
export function detectImageFormatByMagicBytes(
  buffer: Buffer
): DetectedImageFormat | null {
  if (buffer.length < 12) return null;

  // SVG / XML / HTML gizli yükləmə cəhdlərini dərhal rədd et
  const headText = buffer
    .subarray(0, Math.min(256, buffer.length))
    .toString("utf8")
    .trimStart()
    .toLowerCase();
  if (
    headText.startsWith("<svg") ||
    headText.startsWith("<?xml") ||
    headText.startsWith("<!doctype") ||
    headText.startsWith("<html") ||
    headText.includes("<svg") ||
    headText.includes("<script")
  ) {
    return null;
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "png";
  }

  // WebP: RIFF .... WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }

  return null;
}

/**
 * Şəkli yoxlayır, SVG/saxta faylları rədd edir, sharp ilə yenidən WebP-yə kodlayır
 * və bütün EXIF / GPS / XMP / IPTC metaməlumatlarını 100% silir.
 */
export async function sanitizeAnimalPhoto(
  inputBuffer: Buffer,
  declaredMimeType: string
): Promise<SanitizedPhotoResult> {
  if (inputBuffer.length === 0) {
    throw new PhotoValidationError("Şəkil faylı boşdur.");
  }

  if (inputBuffer.length > MAX_ANIMAL_PHOTO_BYTES) {
    throw new PhotoValidationError("Şəkil ölçüsü 5 MB-dan çox ola bilməz.", 413);
  }

  const normalizedMime = declaredMimeType.toLowerCase().trim();
  if (
    normalizedMime === "image/svg+xml" ||
    normalizedMime.includes("svg") ||
    !ALLOWED_MIME_TYPES.has(normalizedMime)
  ) {
    throw new PhotoValidationError(
      "Yalnız JPEG, PNG və WebP şəkillərinə icazə verilir (SVG qadağandır).",
      415
    );
  }

  const detected = detectImageFormatByMagicBytes(inputBuffer);
  if (!detected) {
    throw new PhotoValidationError(
      "Faylın daxili formatı etibarlı şəkil (JPEG, PNG, WebP) deyil.",
      415
    );
  }

  try {
    // .rotate() EXIF orientasiyasını piksellərə tətbiq edir;
    // .withMetadata() çağırılmadığı üçün sharp BÜTÜN EXIF/GPS/XMP/IPTC məlumatlarını tam silir.
    const sanitizedBuffer = await sharp(inputBuffer, {
      limitInputPixels: 25_000_000,
    })
      .rotate()
      .resize({
        width: 1600,
        height: 1600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer();

    const outputMeta = await sharp(sanitizedBuffer).metadata();

    if (outputMeta.exif || outputMeta.xmp || outputMeta.iptc) {
      throw new PhotoValidationError(
        "Şəkildəki gizli metaməlumatlar təmizlənə bilmədi.",
        500
      );
    }

    return {
      buffer: sanitizedBuffer,
      contentType: "image/webp",
      width: outputMeta.width ?? 0,
      height: outputMeta.height ?? 0,
      bytes: sanitizedBuffer.length,
      exifStripped: true,
    };
  } catch (error) {
    if (error instanceof PhotoValidationError) {
      throw error;
    }
    throw new PhotoValidationError(
      "Şəkil oxuna bilmədi və ya zədələnib. Başqa şəkil seçin.",
      400
    );
  }
}
