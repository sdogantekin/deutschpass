import { act, render, screen } from "@testing-library/react-native";
import { useEffect, type ReactElement } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import { BoxHeading } from "../src/components/box-heading";
import { PlainRow } from "../src/components/rows";
import { BoxInset, Text, WholeWords } from "../src/components/text";

test("after a change of the text size, the text is new, but what is around it stays", async () => {
  const starts = jest.fn();
  function Exercise() {
    useEffect(() => starts(), []);
    return (
      <View testID="exercise">
        <Text>Question</Text>
      </View>
    );
  }
  await render(<Exercise />);
  const exercise = screen.getByTestId("exercise");
  const text = screen.getByText("Question");

  const { window } = { window: Dimensions.get("window") };
  await act(() => Dimensions.set({ window: { ...window, fontScale: window.fontScale + 1 } }));

  expect(screen.getByText("Question")).not.toBe(text);
  expect(screen.getByTestId("exercise")).toBe(exercise);
  expect(starts).toHaveBeenCalledTimes(1);
});

test.each([
  ["Bürgermeisterin/Bürgermeister", 0, 288 / (16 * 16 * 0.65 * 1.08)], // the longer half, with "/"
  ["Nicht beantwortet", 0, 288 / (11 * 16 * 0.65 * 1.08)],
  ["Bundespräsident", 36, 252 / (15 * 16 * 0.65 * 1.08)], // in a box
])("%s grows until its longest word fills the line", async (text, box, scale) => {
  const window = Dimensions.get("window");
  await act(() => Dimensions.set({ window: { ...window, width: 320, fontScale: 3 } }));
  await render(
    <BoxInset value={box}>
      <WholeWords inset={32}>{text}</WholeWords>
    </BoxInset>,
  );
  expect(StyleSheet.flatten(screen.getByText(text).props.style).fontSize).toBeCloseTo(16 * scale);
  await act(() => Dimensions.set({ window }));
});

// React Native remembers the height of a text by its size, but not by its limit
// ("maxFontSizeMultiplier"). With a limit, the last line was missing on an iPhone.
test("the size of a text is complete, and the phone adds nothing to it", async () => {
  const window = Dimensions.get("window");
  await act(() => Dimensions.set({ window: { ...window, width: 1000, fontScale: 1.5 } }));
  await render(
    <WholeWords inset={0} style={{ fontSize: 16, lineHeight: 24 }}>
      Son
    </WholeWords>,
  );
  const { props } = screen.getByText("Son");
  expect(props.allowFontScaling).toBe(false);
  expect(props.maxFontSizeMultiplier).toBeUndefined();
  expect(StyleSheet.flatten(props.style)).toMatchObject({ fontSize: 24, lineHeight: 36 });
  await act(() => Dimensions.set({ window }));
});

// At 320, "Lebensmittelgeschäft" has room for 1.03 times 20.
const LONG = "Lebensmittelgeschäft";
const FITTING = 288 / (LONG.length * 0.65 * 1.08);

test.each<[string, () => ReactElement, number]>([
  [
    "a normal text grows at least to 1.4 times, also if its word then breaks",
    () => <WholeWords inset={32} style={{ fontSize: 20 }}>{LONG}</WholeWords>,
    28,
  ],
  [
    "a large text grows only until its word fills the line",
    () => <WholeWords inset={32} isLarge style={{ fontSize: 20 }}>{LONG}</WholeWords>,
    FITTING,
  ],
  [
    "or starts smaller",
    () => <WholeWords inset={32} isLarge style={{ fontSize: 28 }}>{LONG}</WholeWords>,
    FITTING,
  ],
  ["the heading of a box stays below the title of the screen", () => <BoxHeading>Yedek</BoxHeading>, 39],
  ["a short plain row is not larger than its neighbors", () => <PlainRow onPress={() => {}}>Son</PlainRow>, 32],
])("at the largest text size, %s", async (_name, text, fontSize) => {
  const window = Dimensions.get("window");
  await act(() => Dimensions.set({ window: { ...window, width: 320, fontScale: 3.571 } }));
  await render(text());
  const { style } = screen.getByText(/./).props;
  expect(StyleSheet.flatten(style).fontSize).toBeCloseTo(fontSize);
  await act(() => Dimensions.set({ window }));
});
