import { expect, test } from "vitest";
import type { CardSession } from "../../src/b1/card-session";
import { RATINGS } from "../../src/b1/card";
import {
  daysUntilBack,
  nextStep,
  sessionProgress,
  sessionReport,
} from "../../src/b1/session-view";
import type { CardProgress } from "../../src/progress/progress";

const TODAY = "2026-03-10";
const SESSION: CardSession = {
  deckId: "x",
  startedAt: 0,
  cardIds: [],
  position: 0,
  flipped: false,
  ratings: {},
  practice: false,
};

test.each([
  [["a", "b"], 0, 0, 2],
  [["a", "b"], 1, 1, 2],
  // "a" came back: it is not finished, and it does not count twice.
  [["a", "b", "a"], 1, 0, 2],
  [["a", "b", "a"], 2, 1, 2],
  [["a", "b", "a", "a"], 3, 1, 2],
  [["a", "b", "a", "a"], 4, 2, 2],
])("%j at position %i: %i of %i finished", (cardIds, position, finished, total) => {
  expect(sessionProgress({ ...SESSION, cardIds, position })).toEqual({ finished, total });
});

test("the report counts each card once, and very easy as remembered", () => {
  const session: CardSession = {
    ...SESSION,
    cardIds: ["a", "b", "c", "d", "e", "b", "b"],
    position: 7,
    ratings: { a: "good", b: "again", c: "easy", d: "hard", e: "again" },
  };
  expect(sessionReport(session)).toEqual({
    cards: 5,
    remembered: 2,
    hard: 1,
    again: 2,
    hardIds: ["b", "d", "e"],
  });
});

test.each([
  [1, 5, 5, "practice"],
  [1, 0, 0, "practice"],
  [0, 5, 5, "more_cards"],
  [0, 1, 0, "more_cards"],
  [0, 0, 1, "more_cards"],
  [0, 0, 0, "tomorrow"],
])("%i hard words, %i due, %i new: %s", (hard, due, fresh, step) => {
  expect(nextStep(hard, { due, fresh })).toBe(step);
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
