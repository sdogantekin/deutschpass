import { act, render, screen } from "@testing-library/react-native";
import { useRef } from "react";
import { AccessibilityInfo, ScrollView, View } from "react-native";
import { ScrollArea, ScrollProvider, useShowSolution } from "../src/scroll";

function Exercise({ id, isShown }: { id: string; isShown: boolean }) {
  const question = useRef<View>(null);
  const solution = useRef<View>(null);
  useShowSolution(isShown, id, solution, question);
  return (
    <ScrollArea>
      <View testID="question" ref={question} />
      {isShown && <View testID="solution" ref={solution} />}
    </ScrollArea>
  );
}

test("after the answer the solution comes into view, but not if it was there already", async () => {
  jest.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(true);
  // A screen of 500, the question at 200, the solution from 400 to 700.
  const scroll = ScrollView.prototype as unknown as Record<string, jest.Mock>;
  scroll.getNativeScrollRef.mockReturnValue({
    measure: (then: (...numbers: number[]) => void) => then(0, 0, 320, 500),
  });
  jest.mocked(View.prototype.measureLayout).mockImplementation(function (this: View, _to, then) {
    if (this.props.testID === "question") then(0, 200, 320, 100);
    else then(0, 400, 320, 300);
  });
  const show = (id: string, isShown: boolean) => (
    <ScrollProvider>
      <Exercise id={id} isShown={isShown} />
    </ScrollProvider>
  );
  const view = await render(show("one", false));
  screen.getByTestId("screen").props.innerViewRef.current = {
    measure: (then: (...numbers: number[]) => void) => then(0, 0, 320, 1000),
  };
  expect(scroll.scrollTo).not.toHaveBeenCalled();
  await view.rerender(show("one", true));
  await act(async () => {});
  expect(scroll.scrollTo.mock.calls).toEqual([[{ y: 184, animated: false }]]);

  await view.rerender(show("two", true));
  await act(async () => {});
  expect(scroll.scrollTo).toHaveBeenCalledTimes(1);
});
