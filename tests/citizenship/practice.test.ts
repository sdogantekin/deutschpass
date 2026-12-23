import { expect, test } from "vitest";
import {
  selectPractice,
  type PracticeOptions,
} from "../../src/citizenship/practice";
import type { StateCode } from "../../src/citizenship/question";
import { createCatalog } from "../fixtures/questions";
import { seededRandom } from "../fixtures/random";

const all = createCatalog();
const idsOf = (prefix: string) =>
  all.map(({ id }) => id).filter((id) => id.startsWith(`${prefix}-`));

const progress = {
  results: {
    "gen-001": { correct: 1, wrong: 0, streak: 1 },
    "gen-002": { correct: 0, wrong: 1, streak: 0 },
    "gen-003": { correct: 1, wrong: 1, streak: 1 },
    "gen-004": { correct: 2, wrong: 1, streak: 2 },
    "be-001": { correct: 0, wrong: 1, streak: 0 },
    "by-001": { correct: 0, wrong: 1, streak: 0 },
  },
  bookmarks: ["be-010", "by-002", "gen-300", "gen-002"], // in the order of adding
};

const select = (
  options: Partial<PracticeOptions>,
  state: StateCode | null = "be",
) =>
  selectPractice(
    all,
    { ...progress, state },
    { order: "sequential", scope: "mixed", filter: "all", ...options },
    seededRandom(1),
  );

test("scopes, in catalog order", () => {
  expect(select({ scope: "general" })).toEqual(idsOf("gen"));
  expect(select({ scope: "state" })).toEqual(idsOf("be"));
  expect(select({ scope: "mixed" })).toEqual([...idsOf("gen"), ...idsOf("be")]);
});

test("without a state, there are no state questions", () => {
  expect(select({ scope: "state" }, null)).toEqual([]);
  expect(select({ scope: "mixed" }, null)).toEqual(idsOf("gen"));
});

test("state questions and their results follow the chosen state", () => {
  expect(select({ scope: "state", filter: "wrong" }, "by")).toEqual(["by-001"]);
  expect(select({ scope: "state", filter: "wrong" }, "be")).toEqual(["be-001"]);
});

test("unseen: never answered", () => {
  expect(select({ filter: "unseen" })).toEqual([
    ...idsOf("gen").slice(4),
    ...idsOf("be").slice(1),
  ]);
});

test("wrong: until 2 correct answers in a row", () => {
  expect(select({ filter: "wrong" })).toEqual(["gen-002", "gen-003", "be-001"]);
  expect(select({ filter: "wrong", scope: "general" })).toEqual([
    "gen-002",
    "gen-003",
  ]);
});

test("bookmarked, in catalog order", () => {
  expect(select({ filter: "bookmarked" })).toEqual([
    "gen-002",
    "gen-300",
    "be-010",
  ]);
  expect(select({ filter: "bookmarked", scope: "state" })).toEqual(["be-010"]);
});

test("random order has the same questions, shuffled", () => {
  const sequential = select({});
  const random = select({ order: "random" });
  expect(random).not.toEqual(sequential);
  expect([...random].sort()).toEqual([...sequential].sort());
});
