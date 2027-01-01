import { render, screen } from "@testing-library/react-native";
import { Platform, StyleSheet } from "react-native";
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

test.each([
  ["android", 48, 60], // the three buttons of the system
  ["android", 24, 36], // the gesture bar
  ["android", 0, 12],
  ["ios", 34, 34], // the home indicator
  ["ios", 0, 12],
] as const)("room below the buttons on %s with an inset of %i", async (os, bottom, room) => {
  jest.replaceProperty(Platform, "OS", os);
  await render(
    <SafeAreaProvider
      initialMetrics={{ ...METRICS, insets: { ...METRICS.insets, bottom } }}
    >
      <ScrollProvider>
        <Screen bar={<Button>Next</Button>} />
      </ScrollProvider>
    </SafeAreaProvider>,
  );
  const { paddingTop, paddingBottom } = StyleSheet.flatten(screen.getByTestId("bar").props.style);
  expect([paddingTop, paddingBottom]).toEqual([12, room]);
});
