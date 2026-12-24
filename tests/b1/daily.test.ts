import { expect, test } from "vitest";
import { afterRating, isPracticed, newCardsLeft, newCardsOn, streakOn } from "../../src/b1/daily";

const TODAY = "2026-12-23";
const on = (day: string) => ({ day, newCards: 4, streak: 6 });

test("the first rated card starts the streak", () => {
  expect(afterRating(null, true, TODAY)).toEqual({
    day: TODAY,
    newCards: 1,
    streak: 1,
  });
  expect(afterRating(null, false, TODAY)).toEqual({
    day: TODAY,
    newCards: 0,
    streak: 1,
  });
});

test.each([
  ["the same day goes on", TODAY, 5, 4, 6],
  ["the day after adds a day", "2026-12-22", 1, 0, 7],
  ["a gap of one day starts again", "2026-12-21", 1, 0, 1],
  ["a long gap starts again", "2025-12-23", 1, 0, 1],
  ["a clock set back by a day keeps the streak", "2026-12-24", 1, 0, 6],
  ["a clock set back by a month keeps the streak", "2027-01-23", 1, 0, 6],
])("%s", (_, lastDay, newCards, newCardsAfterReview, streak) => {
  expect(afterRating(on(lastDay), true, TODAY)).toEqual({
    day: TODAY,
    newCards,
    streak,
  });
  expect(afterRating(on(lastDay), false, TODAY)).toEqual({
    day: TODAY,
    newCards: newCardsAfterReview,
    streak,
  });
});

test("the new cards of a day are counted beyond the goal, and only for that day", () => {
  expect(newCardsOn(null, TODAY)).toBe(0);
  expect(newCardsOn(on(TODAY), TODAY)).toBe(4);
  expect(newCardsOn({ ...on(TODAY), newCards: 45 }, TODAY)).toBe(45);
  expect(newCardsOn(on("2026-12-22"), TODAY)).toBe(0);
  expect(newCardsOn(on("2026-12-24"), TODAY)).toBe(0); // the clock was set back
});

test("the goal of new cards counts for one day", () => {
  expect(newCardsLeft(null, 10, TODAY)).toBe(10);
  expect(newCardsLeft(on(TODAY), 10, TODAY)).toBe(6);
  expect(newCardsLeft(on("2026-12-22"), 10, TODAY)).toBe(10);
  // The clock was set back.
  expect(newCardsLeft(on("2026-12-24"), 10, TODAY)).toBe(10);
});

test("a changed goal applies on the same day and never goes below 0", () => {
  const last = { day: TODAY, newCards: 10, streak: 1 };
  expect(newCardsLeft(last, 10, TODAY)).toBe(0);
  expect(newCardsLeft(last, 20, TODAY)).toBe(10);
  expect(newCardsLeft(last, 5, TODAY)).toBe(0);
  expect(newCardsLeft({ ...last, newCards: 25 }, 20, TODAY)).toBe(0);
});

/** Progress with cards and lessons on these days. */
const days = (cards: string[], lessons: string[] = [], streak = 1) => ({
  cardsByDay: Object.fromEntries(cards.map((day) => [day, 3])),
  cardDay: cards.length > 0 ? { day: cards.at(-1)!, newCards: 0, streak } : null,
  tips: Object.fromEntries(lessons.map((day, index) => [`lesson-${index}`, day])),
});

test.each<[string, ReturnType<typeof days>, number]>([
  ["nothing", days([]), 0],
  ["only cards", days(["2026-12-21", "2026-12-22", TODAY], [], 3), 3],
  ["only lessons", days([], ["2026-12-22", TODAY]), 2],
  ["cards and lessons in turns", days(["2026-12-20", "2026-12-22"], ["2026-12-21", TODAY]), 4],
  ["both on one day", days([TODAY], [TODAY, TODAY]), 1],
  ["today still open", days(["2026-12-21"], ["2026-12-22"]), 2],
  ["a whole day missed", days(["2026-12-20"], ["2026-12-21"]), 0],
  ["a gap before", days(["2026-12-19", TODAY], ["2026-12-20", "2026-12-22"]), 2],
  // Of these days, only the streak is saved (D43).
  ["a streak from before version 3", { ...days([]), cardDay: on("2026-12-22") }, 6],
  ["the same, and a lesson today", { ...days([], [TODAY]), cardDay: on("2026-12-22") }, 7],
  ["the same, and a lesson before it", { ...days([], ["2026-12-16"]), cardDay: on("2026-12-22") }, 7],
  // Days that are still to come do not count.
  ["the clock set back by a day", days(["2026-12-22", TODAY, "2026-12-24"], [], 3), 2],
  ["the same with a lesson", days([], [TODAY, "2026-12-24"]), 1],
  ["the clock set back by a month", days(["2027-01-23"], ["2027-01-22"]), 0],
])("the streak with %s", (_, progress, streak) => {
  expect(streakOn(progress, TODAY)).toBe(streak);
});

test("the streak goes on over the end of a month and of a year", () => {
  expect(streakOn(days(["2026-02-28"], ["2026-02-27", "2026-03-01"]), "2026-03-01")).toBe(3);
  expect(streakOn(days(["2026-12-31"], ["2027-01-01"]), "2027-01-02")).toBe(2);
});

test("a damaged streak of any length does not stop the page", () => {
  const long = { day: TODAY, newCards: 0, streak: Number.MAX_SAFE_INTEGER };
  expect(streakOn({ ...days([]), cardDay: long }, TODAY)).toBe(10_000);
});

test("a lesson does not change the saved streak of the cards", () => {
  // The cards alone have a gap, but the user sees all days.
  const last = afterRating({ day: "2026-12-21", newCards: 0, streak: 1 }, false, TODAY);
  expect(last.streak).toBe(1);
  const progress = { ...days(["2026-12-21", TODAY], ["2026-12-22"]), cardDay: last };
  expect(streakOn(progress, TODAY)).toBe(3);
});

test.each([
  ["2026-03-28", "2026-03-29", "2026-03-30"],
  ["2026-10-24", "2026-10-25", "2026-10-26"],
])("the streak goes on over the time change after %s", (...days) => {
  const last = days.reduce<ReturnType<typeof afterRating> | null>(
    (day, today) => afterRating(day, false, today),
    null,
  );
  expect(last?.streak).toBe(3);
});

test("a day is practiced with an entry, a lesson, or as part of the last streak", () => {
  const progress = {
    cardsByDay: { "2026-12-10": 1, [TODAY]: 5 },
    cardDay: { day: TODAY, newCards: 0, streak: 3 },
    tips: { gone: "2026-12-08" }, // also a lesson that does not exist any more
  };
  const practiced = (day: string) => isPracticed(progress, day);
  expect(["2026-12-08", "2026-12-10", "2026-12-21", "2026-12-22", TODAY].map(practiced)).toEqual(
    Array(5).fill(true),
  );
  expect(["2026-12-09", "2026-12-11", "2026-12-20", "2026-12-24"].map(practiced)).toEqual(
    Array(4).fill(false),
  );
  expect(isPracticed({ cardsByDay: {}, cardDay: null, tips: {} }, TODAY)).toBe(false);
});

test("the last streak still counts after it is over, and can be of any length", () => {
  const over = { tips: {}, cardsByDay: {}, cardDay: { day: "2026-12-21", newCards: 0, streak: 2 } };
  expect(isPracticed(over, "2026-12-20")).toBe(true);
  expect(isPracticed(over, "2026-12-22")).toBe(false);
  const long = { day: TODAY, newCards: 0, streak: Number.MAX_SAFE_INTEGER };
  expect(isPracticed({ cardsByDay: {}, cardDay: long, tips: {} }, "0001-01-01")).toBe(true);
});
