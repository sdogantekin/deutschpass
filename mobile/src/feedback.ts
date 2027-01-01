import Constants from "expo-constants";
import { Linking } from "react-native";
import type { useT } from "../../src/i18n";

type T = ReturnType<typeof useT>;

/** The address in the Impressum, which is its only place. */
export const contactAddress = (t: T) =>
  t("app.imprint.sections.contact.text").match(/[\w.]+@[\w.]+\w/)![0];

/** An empty email to us. Its last line is the version of the app, and nothing about the person. */
export function feedbackUrl(t: T): string {
  const subject = encodeURIComponent(t("app.feedback.subject"));
  const body = encodeURIComponent(`\r\n\r\n\r\nDeutschpass ${Constants.expoConfig?.version}`);
  return `mailto:${contactAddress(t)}?subject=${subject}&body=${body}`;
}

/** False if the phone has no app for emails. */
export async function openFeedback(t: T): Promise<boolean> {
  try {
    await Linking.openURL(feedbackUrl(t));
    return true;
  } catch {
    return false;
  }
}
