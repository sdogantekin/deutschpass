import { AppState } from "react-native";
import { onVisibilityChange } from "../../src/lib/on-visibility-change";

test("every call has its own listener, and stopping one keeps the other", () => {
  const listeners = new Set<() => void>();
  const add = jest.spyOn(AppState, "addEventListener").mockImplementation((_, listener) => {
    listeners.add(listener as () => void);
    return { remove: () => listeners.delete(listener as () => void) } as never;
  });
  const listener = jest.fn();

  const stop = onVisibilityChange(listener);
  onVisibilityChange(listener);
  expect(add.mock.calls.map(([event]) => event)).toEqual(["change", "change"]);
  listeners.forEach((call) => call());
  expect(listener).toHaveBeenCalledTimes(2);

  stop();
  listeners.forEach((call) => call());
  expect(listener).toHaveBeenCalledTimes(3);
});
