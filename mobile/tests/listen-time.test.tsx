import { act, render, screen } from "@testing-library/react-native";
import { getAnimatedStyle } from "react-native-reanimated";
import { ListenTime } from "../src/components/listen-time";
import { setLanguage } from "../../src/i18n";
import { findVoice, play, silence } from "../src/speech";
import { fakeSpeech, lastOptions } from "./fake-speech";
import { wait } from "./taps";

jest.mock("expo-speech", () => jest.requireActual("./fake-speech").fakeSpeech);
const mockPhone = { isMotionReduced: false };
jest.mock("../src/reduced-motion", () => ({ isMotionReduced: () => mockPhone.isMotionReduced }));

const TEXT = "Guten Tag! ".repeat(40);

beforeAll(() => jest.useFakeTimers({ doNotFake: ["setImmediate"] }));
afterAll(() => jest.useRealTimers());

const bar = () => {
  const { width } = getAnimatedStyle(screen.getByTestId("time-bar")) as { width: string };
  return parseFloat(width);
};

test.each([false, true])("the bar: only forward, full at the end (still: %s)", async (isStill) => {
  mockPhone.isMotionReduced = isStill;
  setLanguage("en");
  const text = TEXT + isStill; // another one, because the app remembers the length
  findVoice();
  await wait(0);
  await render(<ListenTime id="text" text={text} isSlow={false} />);
  jest.spyOn(performance, "now").mockImplementation(() => Date.now());
  global.requestAnimationFrame = (step) => Number(setTimeout(() => step(Date.now()), 16));
  global.cancelAnimationFrame = (id) => clearTimeout(id);
  expect(bar()).toBe(0);

  await act(() => play("text", text));
  await act(() => lastOptions().onStart());
  const real = text.length * 62 * 1.3; // slower than expected
  let last = 0;
  for (let at = 0; at < real; at += 250) {
    await act(() => lastOptions().onBoundary({ charIndex: Math.floor((text.length * at) / real) }));
    await wait(250);
    expect(bar()).toBeGreaterThanOrEqual(last);
    last = bar();
  }
  expect(last).toBeGreaterThan(90);
  expect(last).toBeLessThan(100);
  await act(() => lastOptions().onDone());
  await wait(isStill ? 0 : 300);
  expect(bar()).toBe(100);

  await act(() => play("text", text));
  await wait(0);
  expect(bar()).toBe(0);
  await act(() => silence());
  expect(fakeSpeech.stop).toHaveBeenCalled();
  screen.getByText(/^About \d+ sec$/);
});
