import {
  AndroidHaptics,
  ImpactFeedbackStyle,
  impactAsync,
  performAndroidHapticsAsync,
  selectionAsync,
} from "expo-haptics";
import { Platform } from "react-native";

// On Android as the docs say: it follows the setting of the phone for vibration on touch.
const KINDS = {
  light: {
    ios: () => impactAsync(ImpactFeedbackStyle.Light),
    android: () => performAndroidHapticsAsync(AndroidHaptics.Context_Click),
  },
  tick: {
    ios: () => selectionAsync(),
    android: () => performAndroidHapticsAsync(AndroidHaptics.Clock_Tick),
  },
};

/** Only an extra, and only after a touch: a fault, or a phone without it, never matters. */
export async function vibrate(kind: keyof typeof KINDS): Promise<void> {
  try {
    await KINDS[kind][Platform.OS === "ios" ? "ios" : "android"]();
  } catch {
    // Nothing else depends on it.
  }
}
