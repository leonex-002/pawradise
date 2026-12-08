import azMessages from "../../messages/az.json";

export const az = azMessages;

const AZ_MONTHS = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avqust",
  "sentyabr",
  "oktyabr",
  "noyabr",
  "dekabr",
] as const;

export function formatMessage(
  template: string,
  params: Record<string, string | number>
): string {
  return Object.entries(params).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, String(value)),
    template
  );
}

/**
 * Server və brauzerdə 100% eyni nəticə verən (hydration-safe) Azərbaycan rəqəm formatı
 */
export function formatAzNumber(value: number): string {
  const rounded = Math.round(value);
  return String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/**
 * Server və brauzerdə 100% eyni nəticə verən (hydration-safe) Azərbaycan tarix formatı
 * Nümunə: "2026-12-06" -> "06 dekabr 2026"
 */
export function formatAzDate(date: Date | string): string {
  if (typeof date === "string") {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(date);
    if (match) {
      const year = match[1];
      const monthIdx = Number(match[2]) - 1;
      const day = match[3];
      const monthName = AZ_MONTHS[monthIdx];
      if (monthName) {
        return `${day} ${monthName} ${year}`;
      }
    }
  }

  const parsed = typeof date === "string" ? new Date(date) : date;
  const day = String(parsed.getUTCDate()).padStart(2, "0");
  const monthName = AZ_MONTHS[parsed.getUTCMonth()] ?? "";
  const year = parsed.getUTCFullYear();
  return `${day} ${monthName} ${year}`;
}
