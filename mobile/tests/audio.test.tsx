import { act } from "@testing-library/react-native";
import { router } from "expo-router";
import { renderRouter, screen } from "expo-router/testing-library";
import { State, type TapGesture } from "react-native-gesture-handler";
import { fireGestureHandler, getByGestureTestId } from "react-native-gesture-handler/jest-utils";
import type { Card } from "../../src/b1/card";
import { startCardSession } from "../../src/b1/card-session";
import { DECKS } from "../../src/b1/decks";
import { setLanguage } from "../../src/i18n";
import { updateProgress } from "../../src/progress";
import { emptyProgress } from "../../src/progress/progress";
import { missing } from "./audio-files";
import { createFakeStorage } from "./fake-storage";
import { appGoes, ends, fails, isStopped, loads, log, player } from "./fake-audio";
import { button, press, wait } from "./taps";

const mockStorage = createFakeStorage();
// A getter, because the imports above need it before it is there.
jest.mock("expo-sqlite/kv-store", () => ({
  __esModule: true,
  get default() {
    return mockStorage;
  },
}));

const { cards } = DECKS.find(({ id }) => id === "wohnen")!;
const person = cards.find(({ feminine }) => feminine)!;

beforeAll(() => jest.useFakeTimers({ doNotFake: ["setImmediate"] }));
afterEach(() => missing.clear());
afterAll(() => jest.useRealTimers());

async function open(...cards: Card[]) {
  setLanguage("en");
  mockStorage.saved.set("deutschpass.progress", JSON.stringify(emptyProgress()));
  updateProgress((current) => current); // reads the storage again
  const { deckId } = cards[0];
  startCardSession(
    deckId,
    cards.map(({ id }) => id),
  );
  await renderRouter("./app", { initialUrl: `/cards/${deckId}` });
  // For "firstTap": renderRouter starts this clock again at 0 each time, a phone does not.
  jest.spyOn(performance, "now").mockImplementation(() => Date.now());
  await wait();
  log.length = 0;
}

/** The last one with this name: the other side of a card that was turned has the same. */
async function tapSpeaker(part: "word" | "example" | "second", { id }: Card = person) {
  await act(() => {
    fireGestureHandler<TapGesture>(
      getByGestureTestId(`speaker cards/${id}-${part}`) as TapGesture,
      [{ state: State.BEGAN }, { state: State.ACTIVE }, { state: State.END }],
    );
  });
  await wait();
}

const speakers = () => screen.queryAllByRole("button", { name: /^(Listen|Stop): / });
const isPlaying = () => screen.queryAllByRole("button", { name: /^Stop: / }).length > 0;
const plays = () => log.filter((entry) => entry.startsWith("play"));

test("nothing plays without a tap", async () => {
  await open(person);
  await press(button("Show answer"));
  expect(speakers()).toHaveLength(3); // the word and both examples
  expect(log).toEqual([]);
});

test("no speaker on a card without a recording", async () => {
  const names = ["word", "example", "second"].map((part) => `cards/${person.id}-${part}`);
  names.forEach((name) => missing.add(name));
  await open(person);
  await press(button("Show answer"));
  expect(speakers()).toEqual([]);
});

test("a tap plays the word, and the next one stops", async () => {
  await open(person);
  await tapSpeaker("word");
  await loads();
  expect(log).toEqual(["rate 1", `play cards/${person.id}-word`]);
  expect(isPlaying()).toBe(true);
  expect(screen.queryByRole("button", { name: "Show answer" })).toBeTruthy(); // not turned

  await tapSpeaker("word");
  expect(log.at(-1)).toBe("pause");
  expect(player.isGone).toBe(true);
  expect(isPlaying()).toBe(false);
});

test("one at a time: a new one stops the former", async () => {
  await open(person);
  await press(button("Show answer"));
  await tapSpeaker("example");
  await loads();
  const former = player;
  await tapSpeaker("second");
  await loads();
  expect(plays()).toEqual([`play cards/${person.id}-example`, `play cards/${person.id}-second`]);
  expect(former.playing).toBe(false);

  await act(() => former.tell({ didJustFinish: true })); // the phone says so later
  expect(isPlaying()).toBe(true);
  await ends();
  expect(isPlaying()).toBe(false);
  await tapSpeaker("second"); // from the start
  await loads();
  expect(log.filter((entry) => entry.startsWith("seek"))).toEqual([]);
});

test("screen readers: the double tap does the same", async () => {
  await open(person);
  const [speaker] = speakers();
  await act(() => speaker.props.onAccessibilityTap());
  await loads();
  expect(plays()).toHaveLength(1);
});

test("stops with the next card", async () => {
  await open(person, cards.find(({ id }) => id !== person.id)!);
  await press(button("Show answer"));
  await tapSpeaker("example");
  await loads();
  await press(button("Yes"));
  await wait(1000);
  expect(player.playing).toBe(false);
  expect(isPlaying()).toBe(false);
});

test("stops when the user leaves the screen", async () => {
  await open(person);
  await tapSpeaker("word");
  await loads();
  await act(() => router.navigate("/about"));
  expect(player.playing).toBe(false);
});

test("stops in the background, and does not go on by itself", async () => {
  await open(person);
  await tapSpeaker("word");
  await loads();
  await appGoes("background");
  expect(player.isGone).toBe(true); // or the package would play on when the app comes back
  expect(isPlaying()).toBe(false);
  await appGoes("active");
  expect(plays()).toHaveLength(1);
});

test("nothing plays if the user leaves while it is loaded", async () => {
  await open(person);
  await tapSpeaker("word");
  await act(() => router.navigate("/about"));
  await loads();
  expect(plays()).toEqual([]);
});

test("a call stops it, and a broken file too", async () => {
  await open(person);
  await tapSpeaker("word");
  await loads();
  await isStopped();
  await wait();
  expect(isPlaying()).toBe(false);
  expect(player.isGone).toBe(true); // or the package would play on after the call

  await tapSpeaker("word");
  expect(isPlaying()).toBe(true);
  await fails();
  expect(isPlaying()).toBe(false);
});
