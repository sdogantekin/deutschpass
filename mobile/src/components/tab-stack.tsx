import { Stack } from "expo-router";
import { useTheme } from "../theme";
import { AppHeader } from "./app-header";

/** The screens of one tab. The first one has the header with the language. */
export function TabStack() {
  const { page } = useTheme();

  return (
    <Stack screenOptions={{ contentStyle: { backgroundColor: page } }}>
      <Stack.Screen name="index" options={{ header: () => <AppHeader /> }} />
    </Stack>
  );
}
