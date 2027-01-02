// First, because "expo-router/testing-library" replaces it by one without movements.
import { getAnimatedStyle } from "react-native-reanimated";
import { act } from "@testing-library/react-native";
import { router } from "expo-router";
import { renderRouter, screen } from "expo-router/testing-library";
import { AccessibilityInfo, Platform } from "react-native";
import { State, type PanGesture, type TapGesture } from "react-native-gesture-handler";
import { fireGestureHandler, getByGestureTestId } from "react-native-gesture-handler/jest-utils";
import LENGTHS from "../../content/b1/audio/texts.json";
import { optionsOf, rightOption, type B1Text } from "../../src/b1/text";
import { nextText, TEXTS, wordsOf } from "../../src/b1/texts";
import { ALL_CARDS } from "../../src/b1/decks";
import { setLanguage } from "../../src/i18n";
import { emptyProgress } from "../../src/progress/progress";
import * as screenReader from "../src/screen-reader";
import { createFakeStorage } from "./fake-storage";
import { appGoes, ends, isStopped, loads, log, player, playsTo } from "./fake-audio";
import { button, doubleTap, press, textsOf, wait } from "./taps";

const mockStorage = createFakeStorage();
// A getter, because the imports above need it before it is there.
jest.mock("expo-sqlite/kv-store", () => ({
  __esModule: true,
  get default() {
    return mockStorage;
  },
}));
const focus = jest.spyOn(AccessibilityInfo, "sendAccessibilityEvent");

jest.mock("react-native-reanimated", () => jest.requireActual("react-native-reanimated"));

const KEY = "deutschpass.progress";
const SAVED = JSON.stringify(emptyProgress());
const reading = TEXTS.find(({ kind }) => kind === "read")!;
const listening = TEXTS.find(({ kind }) => kind === "listen")!;
const LENGTH = LENGTHS[listening.slug as keyof typeof LENGTHS].seconds;

let app: ReturnType<typeof renderRouter>;

beforeAll(() => jest.useFakeTimers({ doNotFake: ["setImmediate"] }));
afterAll(() => jest.useRealTimers());

beforeEach(() => {
  setLanguage("en");
  mockStorage.saved.set(KEY, SAVED);
});

async function open(initialUrl: string) {
  app = renderRouter("./app", { initialUrl });
  await app;
  // For "firstTap": renderRouter starts this clock again at 0 each time, a phone does not.
  jest.spyOn(performance, "now").mockImplementation(() => Date.now());
  await wait();
  focus.mockClear();
  log.length = 0;
}

const heading = (name: string) => screen.getByRole("heading", { name });
const start = () => button(`Try ${reading.questions.length} questions`);

/** Answers the questions, the first ones right. */
async function answerAll(text: B1Text, rightCount = text.questions.length) {
  for (const [index, question] of text.questions.entries()) {
    const right = rightOption(question);
    const wrong = optionsOf(question).find((option) => option !== right)!;
    await press(button(index < rightCount ? right : wrong));
    const isLast = index === text.questions.length - 1;
    await press(button(isLast ? "See the result" : "Next"));
  }
  await wait(1500); // the score counts up
}

test("the order of the list, and of the answers", () => {
  const firstHeard = TEXTS.indexOf(listening);
  expect(firstHeard).toBeGreaterThan(1);
  expect(TEXTS.slice(firstHeard).every(({ kind }) => kind === "listen")).toBe(true);
  expect(nextText(TEXTS[firstHeard - 1])).toBeUndefined(); // each kind has its own end
  expect(nextText(TEXTS[0])).toBe(TEXTS[1]);
  expect(nextText(TEXTS.at(-1)!)).toBeUndefined();
  for (const question of TEXTS.flatMap(({ questions }) => questions)) {
    const options = optionsOf(question);
    expect(options).toContain(rightOption(question));
    if (question.kind === "trueFalse") expect(options).toEqual(["Richtig", "Falsch"]);
  }
  for (const text of TEXTS) expect(wordsOf(text)).toHaveLength(text.words.length);
});

test("from German B1 to a text, which a double tap opens once", async () => {
  await open("/b1");
  await press(button("All texts"));
  heading("Reading");
  heading("Listening");
  for (const { title } of TEXTS) button(title.en);
  const row = button(reading.title.en);
  await doubleTap(
    () => row,
    () => row,
  );
  heading(reading.title.en);
  await act(() => router.back());
  expect(app.getPathname()).toBe("/b1/texts");
});

test("an unknown text leads to the list", async () => {
  await open("/text/none");
  expect(app.getPathname()).toBe("/b1/texts");
});

test("reading: the text, a question with its proof, and the text again", async () => {
  await open(`/text/${reading.slug}`);
  screen.getByText(reading.situation.en);
  for (const { de, en } of reading.paragraphs) {
    screen.getByText(de);
    expect(screen.queryByText(en)).toBeNull();
  }

  await press(start());
  const [question] = reading.questions;
  heading(question.de);
  expect(textsOf(focus.mock.calls)).toEqual([question.de]);
  expect(screen.queryByText(reading.paragraphs[1].de)).toBeNull();
  await press(button("Show the text"));
  screen.getByText(reading.paragraphs[1].de);
  await press(button("Close"));

  const quotes = question.proof.map((part) => `„${part}“`);
  quotes.forEach((quote) => expect(screen.queryByText(quote)).toBeNull());
  expect(
    button("Next").props.accessibilityState?.disabled ?? button("Next").props["aria-disabled"],
  ).toBe(true);
  await press(button(rightOption(question)));
  screen.getByLabelText("Right!");
  quotes.forEach((quote) => screen.getByText(quote));
});

test("the end: score, translation, words, and the next text in its place", async () => {
  await open("/b1/texts");
  await press(button(reading.title.en));
  await press(start());
  await answerAll(reading);
  heading("4 / 4 right");
  screen.getByText(reading.paragraphs[0].de);
  expect(screen.queryByText(reading.paragraphs[0].en)).toBeNull();
  await press(screen.getByRole("checkbox", { name: "Show translation" }));
  screen.getByText(reading.paragraphs[0].en);
  const card = ALL_CARDS.find(({ id }) =>
    reading.words.some((word) => "card" in word && word.card === id),
  )!;
  screen.getByText(card.article ? `${card.article} ${card.de}` : card.de);
  screen.getByText(card.en);

  await press(button("Next text"));
  heading(TEXTS[1].title.en);
  await act(() => router.back());
  expect(app.getPathname()).toBe("/b1/texts");
  expect(mockStorage.saved.get(KEY)).toBe(SAVED); // no progress, no streak
});

test("few right: again is the main thing, from the start", async () => {
  await open(`/text/${reading.slug}`);
  await press(start());
  await answerAll(reading, 2);
  heading("2 / 4 right");
  screen.getByText("Take another look at the text, then try again.");
  await press(button("Try again"));
  start();
  await press(start());
  heading(reading.questions[0].de);
  button(rightOption(reading.questions[0])); // no answer yet
});

test("the last text leads to the list", async () => {
  const last = TEXTS.at(-1)!;
  await open(`/text/${last.slug}`);
  await press(start());
  await answerAll(last);
  expect(screen.queryByRole("button", { name: "Next text" })).toBeNull();
  await press(button("All texts"));
  expect(app.getPathname()).toBe("/b1/texts");
});

const numbers = () => screen.getByText(/^\d:\d\d \/ \d:\d\d$/).props.children as string;
const shown = (seconds: number) => `0:${String(Math.round(seconds)).padStart(2, "0")}`;
const slider = () => screen.getByRole("slider", { name: "Place in the recording" });
const slower = () => screen.getByRole("checkbox", { name: "Slower" });

test("listening: as often as wanted, and the text only at the end", async () => {
  await open(`/text/${listening.slug}`);
  const isHidden = () =>
    listening.paragraphs.every(({ de }) => !screen.queryByText(de)) &&
    !screen.queryByRole("button", { name: "Show the text" });
  expect(isHidden()).toBe(true);
  expect(log).toEqual([]);

  await press(button("Listen"));
  await loads();
  expect(log).toEqual(["rate 1", `play texts/${listening.slug}`]);

  // It goes on with the questions.
  await press(start());
  for (const [index, question] of listening.questions.entries()) {
    button("Pause");
    expect(isHidden()).toBe(true);
    await press(button(rightOption(question)));
    expect(isHidden()).toBe(true);
    for (const part of question.proof) expect(screen.queryByText(`„${part}“`)).toBeNull();
    await press(button(index === listening.questions.length - 1 ? "See the result" : "Next"));
  }
  expect(player.playing).toBe(false);
  expect(numbers()).toBe(`0:00 / ${shown(LENGTH)}`);
  listening.paragraphs.forEach(({ de }) => screen.getByText(de));
  for (const question of listening.questions) screen.getAllByText(rightOption(question));
  for (const part of listening.questions.flatMap(({ proof }) => proof)) {
    expect(screen.queryAllByText(`„${part}“`).length).toBeGreaterThan(0);
  }

  await press(button("Listen"));
  await loads();
  await act(() => router.navigate("/b1/texts"));
  expect(player.playing).toBe(false);
});

describe("the recording", () => {
  const drag = async (...xs: number[]) => {
    await act(() => {
      fireGestureHandler<PanGesture>(getByGestureTestId("play bar") as PanGesture, [
        { state: State.BEGAN, x: xs[0] },
        ...xs.map((x) => ({ state: State.ACTIVE, x })),
        { state: State.END, x: xs.at(-1)! },
      ]);
    });
    await wait();
  };

  beforeEach(async () => {
    await open(`/text/${listening.slug}`);
    await act(() => slider().props.onLayout({ nativeEvent: { layout: { width: 220 } } }));
  });

  test("pause, go on, and the end", async () => {
    expect(numbers()).toBe(`0:00 / ${shown(LENGTH)}`);
    await press(button("Listen"));
    await loads();
    await playsTo(7.9);
    expect(numbers()).toBe(`0:07 / ${shown(LENGTH)}`);
    await press(button("Pause"));
    expect(player.isGone).toBe(true);
    await press(button("Continue listening"));
    await loads();
    expect(log.slice(-2)).toEqual(["seek 7.9", `play texts/${listening.slug}`]);

    await ends();
    await wait();
    expect(numbers()).toBe(`${shown(LENGTH)} / ${shown(LENGTH)}`);
    expect(getAnimatedStyle(screen.getByTestId("play-bar-value"))).toMatchObject({ width: "100%" });
    log.length = 0;
    await press(button("Listen"));
    await loads();
    expect(log).toEqual(["rate 1", `play texts/${listening.slug}`]); // from the start
  });

  test("the app in the background: it waits at its place", async () => {
    await press(button("Listen"));
    await loads();
    await playsTo(9);
    await appGoes("background");
    await appGoes("active");
    expect(player.playing).toBe(false);
    button("Continue listening");
    expect(numbers()).toMatch(/^0:09/);
  });

  test("slower: at once, and the times are those of the clock", async () => {
    await press(button("Listen"));
    await loads();
    await playsTo(8);
    await press(slower());
    expect(log.at(-1)).toBe("rate 0.8");
    expect(numbers()).toBe(`0:10 / ${shown(LENGTH / 0.8)}`);
    await press(button("Back 10 seconds"));
    expect(log.at(-1)).toBe("seek 0");
  });

  test("the bar: to drag and to tap, 10 points beside the ends", async () => {
    await drag(20, 110);
    expect(log).toEqual([]); // it does not start
    expect(numbers()).toBe(`${shown(Math.floor(LENGTH / 2))} / ${shown(LENGTH)}`);
    await press(button("Continue listening"));
    await loads();
    expect(log.slice(-2)).toEqual([
      `seek ${Math.round(LENGTH * 5) / 10}`,
      `play texts/${listening.slug}`,
    ]);

    await act(() => {
      fireGestureHandler<TapGesture>(getByGestureTestId("play bar tap") as TapGesture, [
        { state: State.BEGAN, x: 60 },
        { state: State.ACTIVE, x: 60 },
        { state: State.END, x: 60 },
      ]);
    });
    await wait();
    expect(log.at(-1)).toBe(`seek ${Math.round(LENGTH * 2.5) / 10}`);
    button("Pause"); // it plays on
    await drag(60, -50);
    expect(log.at(-1)).toBe("seek 0");
  });

  test("Android: plays again after a seek, or the music of other apps would come back", async () => {
    const os = jest.replaceProperty(Platform, "OS", "android");
    await press(button("Listen"));
    await loads();
    await playsTo(12);
    await press(button("Back 10 seconds"));
    expect(log.slice(-2)).toEqual(["seek 2", `play texts/${listening.slug}`]);
    await playsTo(3); // the places of the phone count again
    expect(numbers()).toMatch(/^0:03/);

    await press(button("Back 10 seconds"));
    await press(button("Pause"));
    expect(player.playing).toBe(false);
    os.restore();
  });

  test("a stop shortly before the end, and the end", async () => {
    await press(button("Listen"));
    await loads();
    await playsTo(LENGTH - 0.2);
    await isStopped();
    await wait();
    expect(player.isGone).toBe(true);
    button("Continue listening");

    await press(button("Continue listening"));
    await loads();
    await isStopped();
    await ends(); // right after it
    await wait();
    button("Listen");
  });

  test("a screen reader: 10 seconds on and back, and no news while it plays", async () => {
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
    const reader = jest.spyOn(screenReader, "isScreenReaderOn").mockReturnValue(true);
    const move = (actionName: string) =>
      act(() => slider().props.onAccessibilityAction({ nativeEvent: { actionName } }));
    const value = () =>
      slider().props["aria-valuetext"] ?? slider().props.accessibilityValue?.text;
    const whole = Math.round(LENGTH);
    expect(value()).toBe(`0 of ${whole} seconds`);
    await move("increment");
    expect(value()).toBe(`10 of ${whole} seconds`);
    expect(announce).not.toHaveBeenCalled(); // the phone says the new value

    await press(button("Continue listening"));
    await loads();
    await playsTo(12);
    expect(value()).toBe(""); // not undefined: Android would forget the name
    await move("decrement");
    expect(log.at(-1)).toBe("seek 2");
    expect(announce.mock.calls).toEqual([[`2 of ${whole} seconds`]]);

    await press(start()); // not together with the question
    expect(player.playing).toBe(false);
    button("Continue listening");
    reader.mockRestore();
  });
});

test.each([0, listening.questions.length])(
  "listening: again with %i right stops the recording",
  async (rightCount) => {
    await open(`/text/${listening.slug}`);
    await press(start());
    await answerAll(listening, rightCount);
    await press(button("Listen"));
    await loads();
    await press(button("Try again"));
    expect(player.playing).toBe(false);
    button("Listen");
  },
);

test.each(["tr", "en"] as const)("no slug is on the screen: %s", async (language) => {
  setLanguage(language);
  await open("/b1/texts");
  for (const { slug } of TEXTS) expect(screen.queryByText(new RegExp(slug))).toBeNull();
});
