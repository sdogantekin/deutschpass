import { normalizePath } from "../lib/path";

export const LANGUAGES = ["tr", "en"] as const;
export type Language = (typeof LANGUAGES)[number];

const STORAGE_KEY = "deutschpass.uiLanguage";

export function languageFromPath(pathname: string): Language | undefined {
  // Lower case, because React Router also matches "/TR".
  const segment = normalizePath(pathname).split("/")[1]?.toLowerCase();
  return LANGUAGES.find((language) => language === segment);
}

/** The same page in the other language, or that language's home if the path has none. */
export function switchLanguagePath(pathname: string, to: Language): string {
  if (!languageFromPath(pathname)) return `/${to}`;
  return normalizePath(pathname).replace(/^\/[^/]+/, `/${to}`);
}

/** `search` can have the language in which the app was installed, "?lang=tr" (D70). */
export function detectLanguage(
  saved: Language | undefined,
  search: string,
  browserLanguage: string,
): Language {
  const installed = new URLSearchParams(search).get("lang");
  return (
    saved ??
    LANGUAGES.find((language) => language === installed) ??
    (browserLanguage.startsWith("tr") ? "tr" : "en")
  );
}

export function readSavedLanguage(): Language | undefined {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return LANGUAGES.find((language) => language === saved);
  } catch {
    return undefined;
  }
}

export function saveLanguage(language: Language): void {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Storage can be blocked. The language still changes, it is just not remembered.
  }
}
