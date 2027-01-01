import { requireOptionalNativeModule } from "expo";
import type { NavigationBar } from "expo-navigation-bar";
import { StatusBar } from "expo-status-bar";
import { Platform } from "react-native";

type Package = { NavigationBar: typeof NavigationBar };

// Only on Android, and not in an app that was built before the package was added, which would
// stop here.
const Bar = requireOptionalNativeModule("ExpoNavigationBar")
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports
    (require("expo-navigation-bar") as Package).NavigationBar
  : null;

/**
 * The clock of the phone, and the buttons of Android, follow the light or dark mode.
 *
 * Android has an old and a new way to color them, and after the first use of the new one it
 * ignores the old one. On Android 12 to 14, StatusBar takes the new one, but NavigationBar the
 * old one. So there must be no StatusBar on Android: "statusBarStyle" in header-options.ts
 * takes the old one too.
 */
export function SystemBar() {
  if (Platform.OS === "ios") return <StatusBar style="auto" />;
  return Bar && <Bar style="auto" />;
}
