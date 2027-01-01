import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ConfirmDialog } from "../src/components/confirm-dialog";

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const wait = () => act(() => jest.advanceTimersByTime(2000));

const show = (onBack: () => void, onConfirm = jest.fn()) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 568 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <ConfirmDialog
        heading="Sure?"
        backLabel="No"
        confirmLabel="Yes"
        onBack={onBack}
        onConfirm={onConfirm}
      >
        <Text>Numbers</Text>
      </ConfirmDialog>
    </SafeAreaProvider>,
  );

test("the dialog tries again until the phone shows it, and the back key goes back", async () => {
  const onBack = jest.fn();
  await show(onBack);
  const first = screen.getByText("Numbers");
  await wait();
  const second = screen.getByText("Numbers");
  expect(second).not.toBe(first);

  await fireEvent(screen.getByTestId("dialog"), "show");
  await wait();
  expect(screen.getByText("Numbers")).toBe(second);

  await fireEvent(screen.getByTestId("dialog"), "requestClose");
  expect(onBack).toHaveBeenCalledTimes(1);
});

test("a dialog that closes before the phone shows it does not try again", async () => {
  const setTimer = jest.spyOn(global, "setInterval");
  const clearTimer = jest.spyOn(global, "clearInterval");
  const { unmount } = await show(jest.fn());
  const timer = setTimer.mock.results[setTimer.mock.calls.findIndex(([, ms]) => ms === 700)].value;
  expect(clearTimer).not.toHaveBeenCalledWith(timer);
  await unmount();
  expect(clearTimer).toHaveBeenCalledWith(timer);
});

test("only the first answer counts", async () => {
  const onBack = jest.fn();
  const onConfirm = jest.fn();
  await show(onBack, onConfirm);
  await fireEvent.press(screen.getByText("Yes"));
  await fireEvent.press(screen.getByText("Yes"));
  await fireEvent.press(screen.getByText("No"));
  expect(onConfirm).toHaveBeenCalledTimes(1);
  expect(onBack).not.toHaveBeenCalled();
});
