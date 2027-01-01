import { act, render, screen } from "@testing-library/react-native";
import { useEffect } from "react";
import { Dimensions, View } from "react-native";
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
  ["Ministerpräsidentin/Ministerpräsident", 0, 288 / (19 * 16 * 0.55)], // the longer half
  ["Nicht beantwortet", 0, 288 / (11 * 16 * 0.55)],
  ["Ministerpräsident", 36, 252 / (17 * 16 * 0.55)], // in a box
])("%s grows until its longest word fills the line", async (text, box, scale) => {
  const window = Dimensions.get("window");
  await act(() => Dimensions.set({ window: { ...window, width: 320 } }));
  await render(
    <BoxInset value={box}>
      <WholeWords inset={32}>{text}</WholeWords>
    </BoxInset>,
  );
  expect(screen.getByText(text).props.maxFontSizeMultiplier).toBeCloseTo(scale);
  await act(() => Dimensions.set({ window }));
});
