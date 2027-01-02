import { Linking, Platform } from "react-native";

const PACKAGE = "com.sdogantekin.deutschpass"; // as in app.config.ts
const APPLE_ID: string = ""; // the number of the app in the App Store. Empty: not there yet.

/** Where a review can be written. The next address is for when the one before does not open. */
export function storePages(appleId = APPLE_ID): string[] {
  if (Platform.OS === "android") {
    return [
      `market://details?id=${PACKAGE}`,
      `https://play.google.com/store/apps/details?id=${PACKAGE}`,
    ];
  }
  return appleId ? [`https://apps.apple.com/app/id${appleId}?action=write-review`] : [];
}

export async function openStorePage(): Promise<void> {
  for (const page of storePages()) {
    try {
      await Linking.openURL(page);
      return;
    } catch {
      // No store on this phone, for example.
    }
  }
}
