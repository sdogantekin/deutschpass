import { getLocales } from "expo-localization";
import Storage from "expo-sqlite/kv-store";
import { useSyncExternalStore } from "react";
import { createStore } from "../lib/store";
import { detectLanguage, LANGUAGES, type Language } from "./language";
import { getT } from "./texts";

export { getT };

const STORAGE_KEY = "deutschpass.uiLanguage";

const store = createStore<Language>(
  detectLanguage(readSavedLanguage(), "", getLocales()[0]?.languageTag ?? ""),
);

/** The saved choice, else the language of the phone. */
export function useLanguage(): Language {
  return useSyncExternalStore(store.subscribe, store.get);
}

export function useT() {
  return getT(useLanguage());
}

export function setLanguage(language: Language): void {
  store.set(language);
  try {
    Storage.setItemSync(STORAGE_KEY, language);
  } catch {
    // The language still changes, it is just not remembered.
  }
}

function readSavedLanguage(): Language | undefined {
  try {
    const saved = Storage.getItemSync(STORAGE_KEY);
    return LANGUAGES.find((language) => language === saved);
  } catch {
    return undefined;
  }
}
