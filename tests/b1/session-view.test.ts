import { expect, test } from "vitest";
import { RATINGS } from "../../src/b1/card";
import { daysUntilBack, sessionProgress } from "../../src/b1/session-view";
import type { CardProgress } from "../../src/progress/progress";

const TODAY = "2026-03-10";

test.each([
  [["a", "b"], 0, 0, 2],
  [["a", "b"], 1, 1, 2],
  // "a" came back: it is not finished, and it does not count twice.
  [["a", "b", "a"], 1, 0, 2],
  [["a", "b", "a"], 2, 1, 2],
  [["a", "b", "a", "a"], 3, 1, 2],
  [["a", "b", "a", "a"], 4, 2, 2],
])("%j at position %i: %i of %i finished", (cardIds, position, finished, total) => {
  const session = { deckId: "x", startedAt: 0, cardIds, position, flipped: false };
  expect(sessionProgress(session)).toEqual({ finished, total });
});

const box = (value: CardProgress["box"]) => ({ box: value, due: TODAY });

test.each([
  ["a new card", undefined, false, [0, 1, 3, 7]],
  ["a card in box 3", box(3), false, [0, 7, 14, 30]],
  ["a card in box 5", box(5), false, [0, 30, 30, 30]],
  ["a repeat", box(1), true, [0, 1, 1, 1]],
])("days until %s comes back, by rating", (_, card, isRepeat, days) => {
  expect(
    RATINGS.map((rating) => daysUntilBack(card, rating, isRepeat, TODAY)),
  ).toEqual(days);
});
