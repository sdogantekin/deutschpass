import { render, screen } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Button } from "../src/components/button";
import { Screen } from "../src/components/screen";
import { ScrollProvider } from "../src/scroll";

const METRICS = {
  frame: { x: 0, y: 0, width: 320, height: 568 },
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
};

test.each([
  [false, undefined],
  [true, 1],
])("a short screen with fills %s", async (fills, flexGrow) => {
  await render(
    <SafeAreaProvider initialMetrics={METRICS}>
      <ScrollProvider>
        <Screen fills={fills}>
          <Button>Next</Button>
        </Screen>
      </ScrollProvider>
    </SafeAreaProvider>,
  );
  // Else the button would take all the free room.
  const { contentContainerStyle } = screen.getByTestId("screen").props;
  expect(StyleSheet.flatten(contentContainerStyle).flexGrow).toBe(flexGrow);
});
