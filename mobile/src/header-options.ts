import { Platform, useColorScheme } from "react-native";
import { useTheme } from "./theme";

/** The header of the system, in the colors of the app. Its back button shows only the arrow. */
export function useHeaderOptions() {
  const { page, ink, link } = useTheme();
  const isDark = useColorScheme() === "dark";

  return {
    contentStyle: { backgroundColor: page },
    headerStyle: { backgroundColor: page },
    headerTitleStyle: { color: ink },
    headerTintColor: link,
    headerBackButtonDisplayMode: "minimal",
    // Of the clock of the phone. Why only on Android: see SystemBar.
    statusBarStyle: Platform.OS === "android" ? (isDark ? "light" : "dark") : undefined,
  } as const;
}
