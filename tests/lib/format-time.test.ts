import { expect, test } from "vitest";
import { formatTime } from "../../src/lib/format-time";

test.each([
  [0, "00:00"],
  [9, "00:09"],
  [60, "01:00"],
  [3599, "59:59"],
  [3600, "60:00"],
])("%i seconds", (seconds, text) => {
  expect(formatTime(seconds)).toBe(text);
});
