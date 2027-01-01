import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useTheme } from "../src/theme";

export default function RootLayout() {
  const { page } = useTheme();

  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ contentStyle: { backgroundColor: page } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
