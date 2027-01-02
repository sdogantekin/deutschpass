import {
  AndroidHaptics,
  ImpactFeedbackStyle,
  impactAsync,
  NotificationFeedbackType,
  notificationAsync,
  performAndroidHapticsAsync,
  selectionAsync,
} from "expo-haptics";
import { Platform } from "react-native";

const android = (type: AndroidHaptics) => () => performAndroidHapticsAsync(type);

/** Before Android 11, a phone does not know the first one. */
const androidOr = (type: AndroidHaptics, older: AndroidHaptics) => () =>
  performAndroidHapticsAsync(type).catch(android(older));

// On Android as the docs say: it follows the setting of the phone for vibration on touch.
const KINDS = {
  light: {
    ios: () => impactAsync(ImpactFeedbackStyle.Light),
    android: android(AndroidHaptics.Context_Click),
  },
  tick: {
    ios: () => selectionAsync(),
    android: android(AndroidHaptics.Clock_Tick),
  },
  // One soft beat.
  right: {
    ios: () => impactAsync(ImpactFeedbackStyle.Medium),
    android: androidOr(AndroidHaptics.Confirm, AndroidHaptics.Context_Click),
  },
  // Several beats, or a long one.
  wrong: {
    ios: () => notificationAsync(NotificationFeedbackType.Error),
    android: androidOr(AndroidHaptics.Reject, AndroidHaptics.Long_Press),
  },
  // A passed exam, or a streak that grows.
  success: {
    ios: () => notificationAsync(NotificationFeedbackType.Success),
    android: androidOr(AndroidHaptics.Confirm, AndroidHaptics.Context_Click),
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
