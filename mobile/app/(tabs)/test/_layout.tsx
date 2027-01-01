import { Stack } from "expo-router";
import { useT } from "../../../../src/i18n";
import { TabStack } from "../../../src/components/tab-stack";

// Below each screen that another one opens in this tab.
export const unstable_settings = { anchor: "index" };

export default function TestLayout() {
  const t = useT();

  return (
    <TabStack>
      <Stack.Screen name="results" options={{ title: t("pages.results.heading") }} />
      <Stack.Screen name="review" options={{ title: t("pages.review.heading") }} />
    </TabStack>
  );
}
