import { expect, test } from "vitest";
import { shuffle } from "../../src/lib/shuffle";
import { seededRandom } from "../fixtures/random";

test("keeps all items and does not change the input", () => {
  const items = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8]);
  const result = shuffle(items, seededRandom(1));
  expect(result).not.toEqual(items);
  expect([...result].sort()).toEqual(items);
});

test("handles an empty list and the limits of the random function", () => {
  expect(shuffle([], () => 0)).toEqual([]);
  expect(shuffle([1, 2, 3], () => 0)).toEqual([2, 3, 1]);
  expect(shuffle([1, 2, 3], () => 1 - Number.EPSILON)).toEqual([1, 2, 3]);
});

test("every order is about equally likely", () => {
  const random = seededRandom(1);
  const counts = new Map<string, number>();
  for (let run = 0; run < 6000; run++) {
    const order = shuffle(["a", "b", "c"], random).join("");
    counts.set(order, (counts.get(order) ?? 0) + 1);
  }
  expect(counts.size).toBe(6);
  for (const count of counts.values()) {
    expect(count).toBeGreaterThan(850);
    expect(count).toBeLessThan(1150);
  }
});
