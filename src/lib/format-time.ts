import type { Language } from "../i18n/language";


/** Minutes and seconds, always with two digits each: "05:09". */
export function formatTime(seconds: number): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
}

/** Date and time of the user's clock. Not for prerendered text. */
export function formatDate(ms: number, language: Language): string {
  return new Intl.DateTimeFormat(language === "en" ? "en-GB" : language, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(ms);
}
