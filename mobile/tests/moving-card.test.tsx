// First, because "expo-router/testing-library" replaces it by one without movements.
import { getAnimatedStyle } from "react-native-reanimated";
import { act } from "@testing-library/react-native";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { renderRouter, screen } from "expo-router/testing-library";
import { AccessibilityInfo, Dimensions, Platform } from "react-native";
import { State, type PanGesture, type TapGesture } from "react-native-gesture-handler";
import { fireGestureHandler, getByGestureTestId } from "react-native-gesture-handler/jest-utils";
import type { Card, Rating } from "../../src/b1/card";
import { startCardSession } from "../../src/b1/card-session";
import { DECKS } from "../../src/b1/decks";
import { setLanguage } from "../../src/i18n";
import { updateProgress, type Progress } from "../../src/progress";
import { emptyProgress } from "../../src/progress/progress";
import { limitOf, ratingOf, resisted } from "../src/card-drag";
import { vibrate } from "../src/haptics";
import { createFakeStorage } from "./fake-storage";
import { button, press, textsOf, wait } from "./taps";

const mockStorage = createFakeStorage();
// A getter, because the imports above need it before it is there.
jest.mock("expo-sqlite/kv-store", () => ({
  __esModule: true,
  get default() {
    return mockStorage;
  },
}));
jest.mock("expo-haptics", () => ({
  ...jest.requireActual("expo-haptics"),
  impactAsync: jest.fn(),
  selectionAsync: jest.fn(),
  performAndroidHapticsAsync: jest.fn(),
}));
const mockPhone = { isMotionReduced: false, isScreenReaderOn: false };
jest.mock("../src/reduced-motion", () => ({ isMotionReduced: () => mockPhone.isMotionReduced }));
jest.mock("../src/screen-reader", () => ({ isScreenReaderOn: () => mockPhone.isScreenReaderOn }));

jest.mock("react-native-reanimated", () => jest.requireActual("react-native-reanimated"));

const KEY = "deutschpass.progress";
const WIDTH = Dimensions.get("window").width;
const FAR = limitOf(WIDTH) + 40;
const deck = DECKS[0];
const cards = deck.cards.slice(0, 4);
const light = jest.mocked(Haptics.impactAsync);
const tick = jest.mocked(Haptics.selectionAsync);
const focus = jest.spyOn(AccessibilityInfo, "sendAccessibilityEvent");

beforeAll(() => jest.useFakeTimers({ doNotFake: ["setImmediate"] }));
afterAll(() => jest.useRealTimers());

beforeEach(async () => {
  mockPhone.isMotionReduced = false;
  mockPhone.isScreenReaderOn = false;
  light.mockReset().mockResolvedValue();
  tick.mockReset().mockResolvedValue();
  setLanguage("en");
  mockStorage.saved.set(KEY, JSON.stringify(emptyProgress()));
  updateProgress((current) => current); // reads the storage again
  startCardSession(
    deck.id,
    cards.map(({ id }) => id),
  );
});

async function open() {
  await renderRouter("./app", { initialUrl: `/cards/${deck.id}` });
  // For "firstTap": renderRouter starts this clock again at 0 each time, a phone does not.
  jest.spyOn(performance, "now").mockImplementation(() => Date.now());
  // The movements need the same clock.
  global.requestAnimationFrame = (step) => Number(setTimeout(() => step(Date.now()), 16));
  await wait();
}

const wordOf = ({ article, de }: Card) => (article ? `${article} ${de}` : de);
const seesWord = (card: Card) => !!screen.queryByRole("heading", { name: wordOf(card) });
const seesMeaning = (card: Card) =>
  !!screen.queryByRole("heading", { name: `Meaning: ${card.en}` });
/** What was saved, in the order of the cards. */
const ratings = () => {
  const saved = (JSON.parse(mockStorage.saved.get(KEY)!) as Progress).cards;
  return cards.map(({ id }) => saved[id] && (saved[id].box > 1 ? "good" : "again"));
};
const moved = (position: number) => {
  const card = screen.getByTestId(`card ${position}`, { includeHiddenElements: true });
  const parts = getAnimatedStyle(card).transform as object[];
  return Object.assign({}, ...parts) as { translateX: number; rotate: string };
};

const dragOf = (position: number) => getByGestureTestId(`drag ${position}`) as PanGesture;

async function tap(position: number, ms = 500) {
  await act(() => {
    fireGestureHandler<TapGesture>(getByGestureTestId(`tap ${position}`) as TapGesture, [
      { state: State.BEGAN },
      { state: State.ACTIVE },
      { state: State.END },
    ]);
  });
  await wait(ms);
}

/** A drag over this way, which ends at this speed. */
async function drag(
  position: number,
  way: number,
  {
    speed = 0,
    end = State.END,
    ms = 500,
  }: { speed?: number; end?: typeof State.END | typeof State.CANCELLED; ms?: number } = {},
) {
  await act(() => {
    const start = Math.sign(way) * 10;
    fireGestureHandler<PanGesture>(dragOf(position), [
      { state: State.BEGAN, translationX: 0 },
      { state: State.ACTIVE, translationX: start },
      { translationX: start + way / 2 },
      { translationX: start + way },
      { translationX: start + way - Math.sign(way) },
      { state: end, translationX: start + way, velocityX: speed },
    ]);
  });
  await wait(ms);
}

describe("what a drag means", () => {
  test.each<[string, number, number, Rating | null]>([
    ["far to the right", 101, 0, "good"],
    ["far to the left", -101, 0, "again"],
    ["not far enough", 99, 0, null],
    ["a short flick", 30, 900, "good"],
    ["a short flick to the left", -30, -900, "again"],
    ["a finger that only slipped", 10, 900, null],
    ["far, but a flick back", 200, -900, null],
    ["slow", 30, 300, null],
  ])("%s", (_name, x, speed, rating) => {
    expect(ratingOf(x, speed, 300)).toBe(rating);
  });

  test("before the turn, a card gives only a little", () => {
    expect(resisted(20)).toBe(3);
    expect(resisted(-1000)).toBe(-14);
  });
});

test("a tap turns the card, and back again, and only what is in front can be read", async () => {
  await open();
  expect(seesWord(cards[0])).toBe(true);
  await tap(0);
  expect(seesMeaning(cards[0])).toBe(true);
  expect(screen.getAllByRole("heading", { name: wordOf(cards[0]) })).toHaveLength(1);
  await tap(0);
  expect(seesWord(cards[0])).toBe(true);
  expect(seesMeaning(cards[0])).toBe(false);
  button("Yes"); // it was turned, so it can be rated
});

test("the second tap of a double tap does not turn the card straight back", async () => {
  await open();
  await tap(0, 100);
  await tap(0);
  expect(seesMeaning(cards[0])).toBe(true);
  expect(light).toHaveBeenCalledTimes(1);
  await tap(0, 100); // to the word, and quickly to the answer again
  await tap(0, 100);
  await tap(0);
  expect(seesMeaning(cards[0])).toBe(true);
});

test("the card below is there, without its answer, and hidden from screen readers", async () => {
  await open();
  const below = screen.getByTestId("card 1", { includeHiddenElements: true });
  expect(JSON.stringify(below.toJSON())).toContain(cards[1].de);
  expect(JSON.stringify(below.toJSON())).not.toContain(cards[1].exampleEn);
  expect(seesWord(cards[1])).toBe(false);
  await tap(0);
  expect(seesWord(cards[1])).toBe(false);
});

test.each<[string, () => Promise<void>, Rating]>([
  ["a drag to the right", () => drag(0, FAR), "good"],
  ["a drag to the left", () => drag(0, -FAR), "again"],
  ["a flick", () => drag(0, 40, { speed: 1200 }), "good"],
  ["the button Yes", () => press(button("Yes")), "good"],
  ["the button No", () => press(button("No")), "again"],
])("%s counts once, and the next card comes", async (_name, rate, rating) => {
  await open();
  await tap(0);
  await rate();
  expect(ratings()).toEqual([rating, undefined, undefined, undefined]);
  expect(seesWord(cards[1])).toBe(true);
  expect(screen.queryByTestId("card 0", { includeHiddenElements: true })).toBeNull();
  button("Show answer");
});

test("a card that counted flies away over the next one", async () => {
  await open();
  await tap(0);
  await drag(0, FAR, { ms: 100 });
  expect(seesWord(cards[1])).toBe(true);
  expect(moved(0).translateX).toBeGreaterThan(FAR);
  expect(moved(0).rotate).not.toBe("0deg");
});

test("not far enough: the card springs back and nothing counts", async () => {
  await open();
  await tap(0, 2000);
  await drag(0, limitOf(WIDTH) - 20, { ms: 20 });
  expect(moved(0).translateX).toBeGreaterThan(0);
  await wait(1500);
  expect(moved(0).translateX).toBeCloseTo(0, 0);
  await drag(0, FAR, { end: State.CANCELLED, ms: 1500 }); // the phone took the finger
  expect(moved(0).translateX).toBeCloseTo(0, 0);
  expect(ratings()).toEqual([undefined, undefined, undefined, undefined]);
  expect(seesMeaning(cards[0])).toBe(true);
});

test("before the turn, nothing counts", async () => {
  await open();
  await drag(0, FAR, { speed: 2000, ms: 20 });
  expect(moved(0).translateX).toBeLessThanOrEqual(14); // only a little
  await wait(1500);
  expect(moved(0).translateX).toBeCloseTo(0, 0);
  expect(seesWord(cards[0])).toBe(true);
  button("Show answer");
  expect(ratings()).toEqual([undefined, undefined, undefined, undefined]);
  expect(tick).not.toHaveBeenCalled();
});

test("the edges belong to the phone, and up and down to the screen", async () => {
  await open();
  const { hitSlop, failOffsetYStart, failOffsetYEnd } = dragOf(0).config as Record<string, unknown>;
  expect(hitSlop).toEqual({ left: -16, right: -16 }); // and 16 beside the card
  expect([failOffsetYStart, failOffsetYEnd]).toEqual([-10, 10]);
});

test("quick swipes one after the other all count, each once", async () => {
  await open();
  for (const [position, way] of [FAR, -FAR, FAR].entries()) {
    await tap(position, 30);
    await drag(position, way, { ms: 30 });
  }
  expect(ratings()).toEqual(["good", "again", "good", undefined]);
  await wait();
  expect(seesWord(cards[3])).toBe(true);
  screen.getByText("2 / 4");
});

test.each([
  ["the next card waits", [cards[0].id, cards[1].id]],
  ["it is the last card", [cards[0].id]],
])("a second swipe before React has drawn does not stop the flight: %s", async (_name, ids) => {
  startCardSession(deck.id, ids);
  await open();
  await tap(0);
  const swipe = (to: number) => [
    { state: State.BEGAN, translationX: 0 },
    { state: State.ACTIVE, translationX: Math.sign(to) * 10 },
    { translationX: to },
    { state: State.END, translationX: to },
  ];
  await act(() => {
    fireGestureHandler<PanGesture>(dragOf(0), swipe(FAR));
    fireGestureHandler<PanGesture>(dragOf(0), swipe(-FAR));
  });
  await wait(1000);
  expect(ratings()[0]).toBe("good");
  expect(screen.queryByTestId("card 0", { includeHiddenElements: true })).toBeNull();
  if (ids.length > 1) expect(seesWord(cards[1])).toBe(true);
  else screen.getByText("Session finished");
});

test("the mark is full as long as the drag would count", async () => {
  await open();
  await tap(0, 2000);
  const isFull = () =>
    getAnimatedStyle(screen.getByTestId("full sign good", { includeHiddenElements: true })).opacity;
  const states: unknown[] = [];
  const limit = limitOf(WIDTH);
  // Without "fireGestureHandler", which always ends the drag.
  const { onStart, onUpdate } = dragOf(0).handlers;
  await act(() => onStart!({ translationX: 10, absoluteY: 100, y: 0 } as never));
  for (const way of [limit - 2, limit + 2, limit - 2]) {
    await act(() => onUpdate!({ translationX: 10 + way } as never));
    await wait(50);
    states.push(isFull());
  }
  expect(states).toEqual([0, 1, 0]);
});

test("a button and a drag at the same time count once", async () => {
  await open();
  await tap(0);
  const pressYes = button("Yes").props.onClick as (event: object) => void;
  await act(() => {
    const drop = { state: State.END, translationX: -FAR - 10 };
    fireGestureHandler<PanGesture>(dragOf(0), [
      { state: State.BEGAN },
      { state: State.ACTIVE, translationX: -10 },
      { translationX: -FAR - 10 },
      drop,
    ]);
    pressYes({ nativeEvent: {}, persist() {}, stopPropagation() {} });
  });
  await wait();
  expect(ratings().filter(Boolean)).toHaveLength(1);
  expect(light).toHaveBeenCalledTimes(2); // for the turn, and once for the rating
  expect(seesWord(cards[1])).toBe(true);
});

test("the last card flies away too, then comes the report", async () => {
  startCardSession(deck.id, [cards[0].id]);
  await open();
  await tap(0);
  await drag(0, FAR, { ms: 50 });
  expect(ratings()[0]).toBe("good"); // saved at once
  expect(screen.queryByText("Session finished")).toBeNull();
  await wait();
  screen.getByText("Session finished");
});

test("who leaves while the last card flies does not find it again", async () => {
  await open();
  await act(() => router.replace("/b1"));
  await act(() => startCardSession(deck.id, [cards[0].id]));
  await act(() => router.navigate(`/cards/${deck.id}`));
  await wait();
  await tap(0);
  await drag(0, FAR, { ms: 50 });
  await act(() => router.back());
  await wait();
  await act(() => router.navigate(`/cards/${deck.id}`));
  await wait();
  expect(screen.queryByRole("button", { name: "Yes" })).toBeNull();
});

test("after the first turn of a session, the card moves a little, once", async () => {
  await open();
  await tap(0, 700);
  expect(moved(0).translateX).toBeGreaterThan(3);
  await wait(600);
  expect(moved(0).translateX).toBeCloseTo(0);
  await drag(0, FAR);
  await tap(1, 700);
  expect(moved(1).translateX).toBe(0);
});

describe("vibration", () => {
  test("light for the turn and when it counts, a tick at the limit", async () => {
    await open();
    expect(light).not.toHaveBeenCalled();
    await tap(0);
    expect(light.mock.calls).toEqual([["light"]]);
    await drag(0, FAR);
    expect(tick).toHaveBeenCalledTimes(1);
    expect(light).toHaveBeenCalledTimes(2);
    await press(button("Show answer"));
    await press(button("No"));
    expect(light).toHaveBeenCalledTimes(4);
    expect(tick).toHaveBeenCalledTimes(1);
  });

  test("Android has its own", async () => {
    jest.replaceProperty(Platform, "OS", "android");
    await vibrate("light");
    await vibrate("tick");
    jest.replaceProperty(Platform, "OS", "ios");
    expect(jest.mocked(Haptics.performAndroidHapticsAsync).mock.calls).toEqual([
      ["context-click"],
      ["clock-tick"],
    ]);
    expect(light).not.toHaveBeenCalled();
  });

  test("a fault does not matter", async () => {
    light.mockRejectedValue(new Error("No vibration"));
    tick.mockImplementation(() => {
      throw new Error("No vibration");
    });
    await open();
    await tap(0);
    await drag(0, FAR);
    expect(ratings()[0]).toBe("good");
    expect(seesWord(cards[1])).toBe(true);
  });
});

describe("with reduced motion", () => {
  beforeEach(() => void (mockPhone.isMotionReduced = true));

  test("the content changes at once, without a hint", async () => {
    await open();
    await tap(0, 0);
    expect(seesMeaning(cards[0])).toBe(true);
    await wait(700);
    expect(moved(0).translateX).toBe(0);
    await press(button("Yes"));
    expect(ratings()[0]).toBe("good");
  });

  test("a drag moves the card without a tilt, and it does not fly", async () => {
    await open();
    await tap(0);
    await act(() => {
      fireGestureHandler<PanGesture>(dragOf(0), [
        { state: State.BEGAN },
        { state: State.ACTIVE, translationX: 10 },
        { translationX: 60 },
        { state: State.END, translationX: 60 },
      ]);
    });
    await wait(0);
    expect(moved(0)).toMatchObject({ translateX: 0, rotate: "0deg" });
    await drag(0, FAR, { ms: 0 });
    expect(ratings()[0]).toBe("good");
    expect(screen.queryByTestId("card 0", { includeHiddenElements: true })).toBeNull();
  });
});

test("with a screen reader, the buttons do it all at once, and the meaning stays", async () => {
  mockPhone.isScreenReaderOn = true;
  await open();
  focus.mockClear();
  await press(button("Show answer"));
  expect(textsOf(focus.mock.calls)).toEqual([cards[0].en]);
  await wait(200);
  expect(moved(0).translateX).toBe(0); // no hint to drag
  await tap(0);
  expect(seesMeaning(cards[0])).toBe(true);
  focus.mockClear();
  await press(button("Yes"));
  expect(textsOf(focus.mock.calls)).toEqual([wordOf(cards[1])]);
  expect(screen.queryByTestId("card 0", { includeHiddenElements: true })).toBeNull();
});
