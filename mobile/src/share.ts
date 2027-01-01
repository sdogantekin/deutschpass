import { Share } from "react-native";
import type { Language } from "../../src/i18n/language";
import { SITE_URL } from "../../src/lib/site";

/** Opens the share sheet of the phone. Closing it without sharing is fine. */
export async function shareText(text: string, language: Language): Promise<void> {
  try {
    // Not in "url", which only an iPhone knows. So the address is there once on every phone.
    await Share.share({ message: `${text} ${SITE_URL}/${language}` });
  } catch {
    // No sheet then.
  }
}
