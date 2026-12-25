import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { nextTip, tipProgress } from "../../src/b1/tip-progress";
import { FACTS } from "../../src/content-facts";
import { createTip } from "../fixtures/tips";

const DAY = "2026-12-24";
const done = (...slugs: string[]) => Object.fromEntries(slugs.map((slug) => [slug, DAY]));
// In the order of the list, which goes by groups.
const tips = [createTip("a", 1), createTip("d", 4), createTip("b", 2), createTip("c", 3)];
const [a, d, b] = tips;

// The 20 lessons before M3f. Those who have done them go on with the new ones (D67).
const FIRST_20 = [
  "satzbau", "vergangenheit", "zukunft", "modalverben", "konjunktiv-ii", "passiv",
  "faelle-und-pronomen", "adjektive", "relativsaetze", "nebensaetze", "infinitiv-mit-zu",
  "saetze-verbinden", "praepositionen", "verben-mit-praepositionen", "arbeit-und-bewerbung",
  "gesundheit-und-alltag", "wohnen-umwelt-verkehr", "reisen-medien-beziehungen",
  "schreiben", "sprechen",
];
const REAL = FACTS.tips;

beforeEach(() => {
  vi.spyOn(FACTS, "tips", "get").mockReturnValue(tips);
});
afterEach(() => {
  vi.restoreAllMocks();
});

test("the next tip goes by the order, not by the groups: first the later ones, then the first", () => {
  expect(nextTip(done("a"), a)?.slug).toBe("b");
  expect(nextTip(done("b", "c"), b)?.slug).toBe("d");
  expect(nextTip(done("a", "d"), d)?.slug).toBe("b");
  expect(nextTip(done("a", "b", "c", "d"), b)).toBeUndefined();
  expect(nextTip(done("a", "c", "d"), b)).toBeUndefined(); // never the same again
});

test("the progress counts only tips that exist, and offers the first open one", () => {
  expect(tipProgress()).toMatchObject({ number: 0, total: 4, next: { slug: "a" } });
  expect(tipProgress(done("a", "gone"))).toMatchObject({ number: 1, next: { slug: "b" } });
  expect(tipProgress(done("a", "b", "c", "d"))).toEqual({ number: 4, total: 4, next: undefined });
});

test("the real lessons: the first one, the next one, and the new ones for those who did the first 20", () => {
  vi.spyOn(FACTS, "tips", "get").mockReturnValue(REAL);
  const orders = REAL.map(({ order }) => order);
  expect(new Set(orders).size).toBe(orders.length);
  expect(tipProgress().next?.slug).toBe("satzbau");
  expect(tipProgress(done("satzbau")).next?.slug).toBe("vergangenheit");
  expect(tipProgress(done("satzbau", "vergangenheit")).next?.slug).toBe("trennbare-verben");
  expect(REAL.map(({ slug }) => slug)).toEqual(expect.arrayContaining(FIRST_20));
  expect(tipProgress(done(...FIRST_20))).toMatchObject({
    number: 20, total: REAL.length, next: { slug: "trennbare-verben" },
  });
});
