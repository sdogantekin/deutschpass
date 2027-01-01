import { useTheme } from "./theme";

/** The header of the system, in the colors of the app. Its back button shows only the arrow. */
export function useHeaderOptions() {
  const { page, ink, link } = useTheme();

  return {
    contentStyle: { backgroundColor: page },
    headerStyle: { backgroundColor: page },
    headerTitleStyle: { color: ink },
    headerTintColor: link,
    headerBackButtonDisplayMode: "minimal",
  } as const;
}
