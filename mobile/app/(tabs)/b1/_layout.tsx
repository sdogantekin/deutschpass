import { Stack } from "expo-router";
import { useT } from "../../../../src/i18n";
import { TabStack } from "../../../src/components/tab-stack";

// Below each screen that another one opens in this tab.
export const unstable_settings = { anchor: "index" };

export default function GermanB1Layout() {
  const t = useT();

  return (
    <TabStack>
      <Stack.Screen name="lessons" options={{ title: t("pages.tips.heading") }} />
      <Stack.Screen name="texts" options={{ title: t("pages.texts.heading") }} />
    </TabStack>
  );
}
