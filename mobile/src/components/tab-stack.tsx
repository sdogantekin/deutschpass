import { Stack } from "expo-router";
import type { ReactNode } from "react";
import { useT } from "../../../src/i18n";
import { useHeaderOptions } from "../header-options";
import { AppHeader } from "./app-header";

/** The screens of one tab. The first one has the header with the language. */
export function TabStack({ children }: { children?: ReactNode }) {
  const t = useT();

  return (
    <Stack screenOptions={useHeaderOptions()}>
      {/* The title is read out with the back button of the next screen. */}
      <Stack.Screen name="index" options={{ title: t("appName"), header: () => <AppHeader /> }} />
      {children}
    </Stack>
  );
}
