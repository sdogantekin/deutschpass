import { act, renderHook } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import {
  closeCardSession,
  flipCard,
  isRepeat,
  nextCard,
  startCardSession,
  useCardSession,
} from "../../src/b1/card-session";
import type { Rating } from "../../src/b1/card";

afterEach(() => {
  act(closeCardSession);
  vi.useRealTimers();
});

function current(deckId = "alltag") {
  const { result, unmount } = renderHook(() => useCardSession(deckId));
  unmount();
  return result.current;
}

function flipAndRate(rating: Rating): void {
  flipCard();
  nextCard(rating);
}

test("a session starts with the first card, not flipped", () => {
  vi.useFakeTimers({ toFake: ["Date"], now: 1_800_000_000_000 });
  startCardSession("alltag", ["a", "b"]);
  expect(current()).toEqual({
    deckId: "alltag",
    startedAt: 1_800_000_000_000,
    cardIds: ["a", "b"],
    position: 0,
    flipped: false,
  });
});

test("components see every change", () => {
  const { result } = renderHook(() => useCardSession("alltag"));
  expect(result.current).toBeNull();
  act(() => startCardSession("alltag", ["a"]));
  act(flipCard);
  expect(result.current?.flipped).toBe(true);
  act(closeCardSession);
  expect(result.current).toBeNull();
});

test("there is one session, and another deck does not see it", () => {
  startCardSession("alltag", ["a"]);
  expect(current("wohnen")).toBeNull();
  expect(current()).not.toBeNull(); // looking at another deck does not end it
  startCardSession("wohnen", ["w"]);
  expect(current()).toBeNull();
  expect(current("wohnen")?.cardIds).toEqual(["w"]);
});

test.each(["hard", "good", "easy"] as const)(
  "after %s, the card does not come back",
  (rating) => {
    startCardSession("alltag", ["a", "b"]);
    flipAndRate(rating);
    expect(current()).toMatchObject({
      cardIds: ["a", "b"],
      position: 1,
      flipped: false,
    });
  },
);

test("after Again, the card comes back at the end until it is rated otherwise", () => {
  const given = ["a", "b"];
  startCardSession("alltag", given);
  expect(isRepeat(current()!)).toBe(false);
  flipAndRate("again");
  expect(current()?.cardIds).toEqual(["a", "b", "a"]);
  expect(isRepeat(current()!)).toBe(false); // b
  flipAndRate("good");
  expect(isRepeat(current()!)).toBe(true);
  flipAndRate("again");
  expect(isRepeat(current()!)).toBe(true);
  flipAndRate("hard");
  expect(current()).toMatchObject({
    cardIds: ["a", "b", "a", "a"],
    position: 4,
  });
  expect(given).toEqual(["a", "b"]);
});

test("the second click of a double click does not reach the next card", () => {
  startCardSession("alltag", ["a", "b", "c"]);
  flipCard();
  nextCard("again");
  const afterFirstClick = current();
  nextCard("again");
  expect(current()).toBe(afterFirstClick);
  expect(afterFirstClick).toMatchObject({ position: 1, flipped: false });
});

test("flipping twice keeps the back on screen", () => {
  startCardSession("alltag", ["a"]);
  flipCard();
  flipCard();
  expect(current()?.flipped).toBe(true);
});

test("after the last card, only closing or a new start changes the session", () => {
  startCardSession("alltag", ["a"]);
  flipAndRate("good");
  const over = current()!;
  expect(over.position).toBe(over.cardIds.length);
  expect(isRepeat(over)).toBe(false);
  flipAndRate("again");
  expect(current()).toBe(over);
  closeCardSession();
  expect(current()).toBeNull();
});

test("without a session, nothing happens", () => {
  flipAndRate("again");
  expect(current()).toBeNull();
});
