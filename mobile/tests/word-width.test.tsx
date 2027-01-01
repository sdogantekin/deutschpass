import { act, render, screen } from "@testing-library/react-native";
import { Dimensions, StyleSheet, View } from "react-native";
import { WholeWords } from "../src/components/text";
import { LetterRuler } from "../src/word-width";

test("the letters of the phone are measured once, and then decide how far a text grows", async () => {
  // All mocks of React Native share this function. "m" is as wide as its height, others half.
  const measure = jest.mocked(View.prototype.measure).mockImplementation(function (
    this: View,
    then,
  ) {
    const text = this.props.children as unknown as string;
    then(0, 0, text.length * 28 * (text[0] === "m" ? 1 : 0.5), 0, 0, 0);
  });
  const window = Dimensions.get("window");
  await act(() => Dimensions.set({ window: { ...window, width: 320, fontScale: 9 } }));
  await render(
    <>
      <LetterRuler />
      <WholeWords inset={32}>ja kommen</WholeWords>
    </>,
  );
  expect(StyleSheet.flatten(screen.getByText("ja kommen").props.style).fontSize).toBeCloseTo(
    288 / ((2 * 1 + 4 * 0.5) * 1.08),
  );
  expect(screen.queryByText("mmmmmmmmmm", { includeHiddenElements: true })).toBeNull();
  measure.mockReset();
  await act(() => Dimensions.set({ window }));
});
