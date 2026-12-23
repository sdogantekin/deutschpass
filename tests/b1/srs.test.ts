import { expect, test } from "vitest";
import { isDue, rate, stageOf } from "../../src/b1/srs";

const TODAY = "2026-12-23";

test.each([
  // The same table as in D34. A new card counts as box 1.
  [undefined, "again", 1, "2026-12-24"],
  [undefined, "hard", 1, "2026-12-24"],
  [undefined, "good", 2, "2026-12-26"],
  [undefined, "easy", 3, "2026-12-30"],
  [1, "again", 1, "2026-12-24"],
  [1, "hard", 1, "2026-12-24"],
  [1, "good", 2, "2026-12-26"],
  [1, "easy", 3, "2026-12-30"],
  [2, "again", 1, "2026-12-24"],
  [2, "hard", 2, "2026-12-26"],
  [2, "good", 3, "2026-12-30"],
  [2, "easy", 4, "2027-01-06"],
  [3, "again", 1, "2026-12-24"],
  [3, "hard", 3, "2026-12-30"],
  [3, "good", 4, "2027-01-06"],
  [3, "easy", 5, "2027-01-22"],
  [4, "again", 1, "2026-12-24"],
  [4, "hard", 4, "2027-01-06"],
  [4, "good", 5, "2027-01-22"],
  [4, "easy", 5, "2027-01-22"],
  [5, "again", 1, "2026-12-24"],
  [5, "hard", 5, "2027-01-22"],
  [5, "good", 5, "2027-01-22"],
  [5, "easy", 5, "2027-01-22"],
] as const)("box %s rated %s goes to box %i, due %s", (box, rating, next, due) => {
  // Overdue, because the interval counts from today, not from the old due date.
  const card = box && { box, due: "2026-12-01" };
  expect(rate(card, rating, TODAY)).toEqual({ box: next, due });
});

test("the change to and from summer time does not move a due date", () => {
  expect(rate(undefined, "again", "2026-03-28").due).toBe("2026-03-29");
  expect(rate(undefined, "good", "2026-03-28").due).toBe("2026-03-31");
  expect(rate(undefined, "again", "2026-10-24").due).toBe("2026-10-25");
  expect(rate(undefined, "good", "2026-10-24").due).toBe("2026-10-27");
});

test("a card is due from its due date on, and a new card is not due", () => {
  const card = { box: 5, due: TODAY } as const;
  expect(isDue(card, "2026-12-22")).toBe(false);
  expect(isDue(card, TODAY)).toBe(true);
  expect(isDue(card, "2027-01-01")).toBe(true);
  expect(isDue(undefined, TODAY)).toBe(false);
});

test("boxes 1 to 3 are learning, 4 and 5 are known", () => {
  const stages = ([1, 2, 3, 4, 5] as const).map((box) =>
    stageOf({ box, due: TODAY }),
  );
  expect(stages).toEqual(["learning", "learning", "learning", "known", "known"]);
  expect(stageOf(undefined)).toBe("new");
});
