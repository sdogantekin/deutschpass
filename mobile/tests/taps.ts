import { act, screen, userEvent } from "@testing-library/react-native";

// For tests with a clock that stands still.

type Element = ReturnType<typeof button>;

export const button = (name: string | RegExp) => screen.getByRole("button", { name });
export const radio = (name: string | RegExp) => screen.getByRole("radio", { name });

/** The texts in what the screen reader reads next. "calls": of sendAccessibilityEvent. */
export const textsOf = (calls: unknown[][]) =>
  calls.map(([part]) => {
    const texts: string[] = [];
    JSON.stringify((part as { props: object }).props, (key, value) => {
      if (key === "children" && typeof value === "string") texts.push(value);
      return key === "_owner" ? undefined : value;
    });
    return texts.join(" ");
  });

/** Longer than a double tap. */
export const wait = (ms = 500) => act(() => jest.advanceTimersByTime(ms));

/** A tap, and then time to look. */
export async function press(element: Element) {
  await userEvent.setup().press(element);
  await wait();
}

/** All taps of a double tap, each on what is there at that time. */
export async function doubleTap(...elements: (() => Element)[]) {
  for (const element of elements) await userEvent.setup().press(element());
  await wait();
}
