/**
 * Açıq yönləndirmə (open redirect) hücumlarının qarşısını alır.
 * Yalnız nisbi daxili yolları (/dashboard, /post-listing və s.) qəbul edir.
 */
export function getSafeNextPath(rawNext: string | null | undefined, fallback = "/dashboard"): string {
  if (!rawNext) return fallback;
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("://")) {
    return fallback;
  }
  return trimmed;
}
