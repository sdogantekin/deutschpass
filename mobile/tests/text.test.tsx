import { act, render, screen } from "@testing-library/react-native";
import { useEffect } from "react";
import { Dimensions, View } from "react-native";
import { Text } from "../src/components/text";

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
