import { act, within } from "@testing-library/react-native";
import { router } from "expo-router";
import { renderRouter, screen } from "expo-router/testing-library";
import { AccessibilityInfo, AppState } from "react-native";
import { ALL_CARDS } from "../../src/b1/decks";
import { setLanguage } from "../../src/i18n";
import { emptyProgress } from "../../src/progress/progress";
import { nextText, optionsOf, rightOption, TEXTS, wordsOf, type B1Text } from "../src/b1-text";
import * as screenReader from "../src/screen-reader";
import { createFakeStorage } from "./fake-storage";
import { ANNA, appGoes, fakeSpeech, lastOptions, spoken } from "./fake-speech";
import { button, doubleTap, press, textsOf, wait } from "./taps";

const mockStorage = createFakeStorage();
// A getter, because the imports above need it before it is there.
jest.mock("expo-sqlite/kv-store", () => ({
  __esModule: true,
  get default() {
    return mockStorage;
  },
}));
jest.mock("expo-speech", () => jest.requireActual("./fake-speech").fakeSpeech);
jest.spyOn(AppState, "addEventListener");
const focus = jest.spyOn(AccessibilityInfo, "sendAccessibilityEvent");

const KEY = "deutschpass.progress";
const SAVED = JSON.stringify(emptyProgress());
const reading = TEXTS.find(({ kind }) => kind === "read")!;
const listening = TEXTS.find(({ kind }) => kind === "listen")!;
const wholeText = ({ paragraphs }: B1Text) => paragraphs.map(({ de }) => de).join("\n");

let app: ReturnType<typeof renderRouter>;

beforeAll(() => jest.useFakeTimers({ doNotFake: ["setImmediate"] }));
afterAll(() => jest.useRealTimers());

beforeEach(() => {
  fakeSpeech.voices = [ANNA];
  setLanguage("en");
  mockStorage.saved.set(KEY, SAVED);
});

async function open(initialUrl: string) {
  app = renderRouter("./app", { initialUrl });
  await app;
  // For "firstTap": renderRouter starts this clock again at 0 each time, a phone does not.
  jest.spyOn(performance, "now").mockImplementation(() => Date.now());
  await appGoes("active"); // looks for the voices of this test
  await wait();
  focus.mockClear();
  fakeSpeech.speak.mockClear();
  fakeSpeech.stop.mockClear();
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
  expect(TEXTS.map(({ kind, order }) => `${kind} ${order}`)).toEqual([
    "read 1",
    "listen 1",
    "read 2",
    "listen 2",
  ]);
  expect(nextText(TEXTS[0], true)).toBe(TEXTS[1]);
  expect(nextText(TEXTS[0], false)).toBe(TEXTS[2]);
  expect(nextText(TEXTS[3], true)).toBeUndefined();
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
  for (const { title, kind } of TEXTS) {
    button(`${title.en}, ${kind === "read" ? "Reading" : "Listening"}`);
  }
  const row = button(`${reading.title.en}, Reading`);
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
  await press(button(`${reading.title.en}, Reading`));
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

test("listening: as often as wanted, slower, and the text only at the end", async () => {
  await open(`/text/${listening.slug}`);
  const isHidden = () =>
    listening.paragraphs.every(({ de }) => !screen.queryByText(de)) &&
    !screen.queryByRole("button", { name: "Show the text" });
  expect(isHidden()).toBe(true);
  expect(spoken()).toEqual([]);

  await press(button("Listen"));
  expect(spoken()).toEqual([wholeText(listening)]);
  expect(lastOptions().rate).toBe(1);
  await press(button("Stop"));
  expect(fakeSpeech.stop).toHaveBeenCalledTimes(1);

  await press(screen.getByRole("checkbox", { name: "Slower" }));
  expect(spoken()).toHaveLength(1); // not by itself
  await press(button("Listen"));
  expect(lastOptions().rate).toBe(0.75);

  // It goes on with the questions, and keeps its speed.
  await press(start());
  button("Stop");
  await press(screen.getByRole("checkbox", { name: "Slower" }));
  expect(lastOptions().rate).toBe(1);

  for (const [index, question] of listening.questions.entries()) {
    expect(isHidden()).toBe(true);
    await press(button(rightOption(question)));
    expect(isHidden()).toBe(true);
    for (const part of question.proof) expect(screen.queryByText(`„${part}“`)).toBeNull();
    await press(button(index === listening.questions.length - 1 ? "See the result" : "Next"));
  }
  expect(fakeSpeech.stop).toHaveBeenCalledTimes(3); // stop, other speed, the result
  listening.paragraphs.forEach(({ de }) => screen.getByText(de));
  for (const question of listening.questions) screen.getAllByText(rightOption(question));
  for (const part of listening.questions.flatMap(({ proof }) => proof)) {
    expect(screen.queryAllByText(`„${part}“`).length).toBeGreaterThan(0);
  }

  await press(button("Listen"));
  await act(() => router.navigate("/b1/texts"));
  expect(fakeSpeech.stop).toHaveBeenCalledTimes(4);
});

test.each([0, listening.questions.length])(
  "listening: again with %i right stops the recording",
  async (rightCount) => {
    await open(`/text/${listening.slug}`);
    await press(start());
    await answerAll(listening, rightCount);
    await press(button("Listen"));
    button("Stop");
    fakeSpeech.stop.mockClear();
    await press(button("Try again"));
    expect(fakeSpeech.stop).toHaveBeenCalledTimes(1);
    button("Listen");
  },
);

describe("the time of a recording", () => {
  const text = wholeText(listening);
  const expected = text.length * 62; // jest-expo is an iPhone
  const time = () => screen.getByLabelText(/^About \d+ seconds$/);
  const numbers = () => within(time()).getByText(/\d/).props.children as string;
  const seconds = (shown: string) => {
    const [minutes, rest] = shown.split(":").map(Number);
    return minutes * 60 + rest;
  };


  test("the length, then where the voice is, and at the end the real length", async () => {
    await open(`/text/${listening.slug}`);
    expect(numbers()).toBe(`About ${Math.round(expected / 5000) * 5} sec`);
    await press(button("Listen"));
    expect(numbers()).toMatch(/^0:00 \/ 0:\d\d$/); // the phone has not begun
    await wait(3000);
    expect(numbers()).toMatch(/^0:00 \//);

    // A voice that needs a fifth more time than expected.
    const real = expected * 1.2;
    await act(() => lastOptions().onStart());
    for (let at = 250; at < real; at += 250) {
      await act(() => {
        lastOptions().onBoundary({ charIndex: Math.floor((text.length * at) / real) });
        jest.advanceTimersByTime(250);
      });
      const [passed, length] = numbers().split(" / ").map(seconds);
      expect(passed).toBe(Math.floor(at / 1000));
      expect(passed).toBeLessThanOrEqual(length);
    }
    await act(() => lastOptions().onDone());
    const [passed, length] = numbers().split(" / ");
    expect(passed).toBe(length);
    expect(Math.abs(seconds(length) - real / 1000)).toBeLessThan(1);
    button("Listen");
    await wait(5000);
    expect(numbers()).toBe(`${passed} / ${length}`);

    // Now the length is known.
    await press(button("Listen"));
    expect(numbers()).toBe(`0:00 / ${length}`);
    expect(screen.getByLabelText(`About ${Math.round(real / 5000) * 5} seconds`)).toBeTruthy();
  });

  test("stop and another speed go back to the start", async () => {
    await open(`/text/${listening.slug}`);
    await press(screen.getByRole("checkbox", { name: "Slower" }));
    const slow = `About ${Math.round((expected * 1.1) / 5000) * 5} sec`;
    expect(numbers()).toBe(slow);
    await press(button("Listen"));
    await act(() => lastOptions().onStart());
    await wait(4000);
    expect(numbers()).toMatch(/^0:04 \//);
    await press(button("Stop"));
    expect(numbers()).toBe(slow);

    await press(button("Listen"));
    await act(() => lastOptions().onStart());
    await wait(4000);
    await press(screen.getByRole("checkbox", { name: "Slower" }));
    expect(numbers()).toMatch(/^0:00 \//);
    await act(() => lastOptions().onStart());
    await act(() => lastOptions().onDone());
    await press(screen.getByRole("checkbox", { name: "Slower" }));
    expect(numbers()).toBe(slow); // not the end of the other speed
  });

  test("it goes on with the next question, and a screen reader hears nothing of it", async () => {
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibilityWithOptions");
    await open(`/text/${listening.slug}`);
    await press(button("Listen"));
    await act(() => lastOptions().onStart());
    await wait(3000);
    const name = time().props["aria-label"] ?? time().props.accessibilityLabel;
    await press(start());
    await wait(3000);
    expect(numbers()).toMatch(/^0:0[67] \//);
    expect(time().props["aria-label"] ?? time().props.accessibilityLabel).toBe(name);
    expect(announce).not.toHaveBeenCalled();
  });
});

test("listening with a screen reader: silent with each question", async () => {
  const reader = jest.spyOn(screenReader, "isScreenReaderOn").mockReturnValue(true);
  await open(`/text/${listening.slug}`);
  await press(button("Listen"));
  await press(start());
  expect(fakeSpeech.stop).toHaveBeenCalledTimes(1);
  await press(button("Listen"));
  await press(button(rightOption(listening.questions[0])));
  expect(fakeSpeech.stop).toHaveBeenCalledTimes(1);
  await press(button("Next"));
  expect(fakeSpeech.stop).toHaveBeenCalledTimes(2);
  reader.mockRestore();
});

test("no German voice: one line, and nothing to listen to", async () => {
  fakeSpeech.voices = [];
  const line = "Your phone has no German voice, so the listening texts cannot be opened.";
  await open("/b1/texts");
  screen.getByText(line);
  expect(screen.queryAllByRole("button", { name: /, Listening$/ })).toEqual([]);
  expect(screen.queryAllByRole("button", { name: /, Reading$/ })).toHaveLength(2);

  await act(() => router.navigate(`/text/${listening.slug}`));
  await wait();
  expect(screen.queryAllByRole("button", { name: /Listen|Try/ })).toEqual([]);
});

test.each(["tr", "en"] as const)("no slug is on the screen: %s", async (language) => {
  setLanguage(language);
  await open("/b1/texts");
  for (const { slug } of TEXTS) expect(screen.queryByText(new RegExp(slug))).toBeNull();
});
