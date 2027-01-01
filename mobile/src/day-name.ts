import type { Language } from "../../src/i18n/language";

/** A day like "2026-12-23" in words. */
export function dayName(
  day: string,
  language: Language,
  options: Intl.DateTimeFormatOptions,
): string {
  const format = new Intl.DateTimeFormat(language === "en" ? "en-GB" : language, {
    ...options,
    timeZone: "UTC",
  });
  return format.format(new Date(day));
}
