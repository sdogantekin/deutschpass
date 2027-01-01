import { Stack } from "expo-router";
import type { ReactNode } from "react";
import { useT } from "../../../src/i18n";
import { useHeaderOptions } from "../header-options";

/** The screens of one tab. On the first one, its heading is enough (D81). */
export function TabStack({ children }: { children?: ReactNode }) {
  const t = useT();

  return (
    <Stack screenOptions={useHeaderOptions()}>
      {/* The title is read out with the back button of the next screen. */}
      <Stack.Screen name="index" options={{ title: t("appName"), headerShown: false }} />
      {children}
    </Stack>
  );
}
