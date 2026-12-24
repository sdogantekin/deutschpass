import { expect, test } from "vitest";
import {
  accuracyPercent,
  countAnswered,
  countWrong,
  readiness,
  statsOf,
} from "../../src/citizenship/stats";
import { fullProgress } from "../fixtures/progress";
import { createCatalog } from "../fixtures/questions";

test("counts seen questions and all answers of the given questions only", () => {
  const results = {
    "gen-001": { correct: 3, wrong: 1, streak: 1 },
    "gen-003": { correct: 0, wrong: 4, streak: 0 },
    "be-001": { correct: 5, wrong: 5, streak: 0 },
  };
  const questions = createCatalog().slice(0, 300);
  expect(statsOf(questions, results)).toEqual({
    total: 300,
    seen: 2,
    correct: 3,
    wrong: 5,
  });
  expect(statsOf(questions, {})).toEqual({
    total: 300,
    seen: 0,
    correct: 0,
    wrong: 0,
  });
});

test.each([
  [[20], 20, 1],
  [[20, 25], 22.5, 2],
  [[10, 20, 30], 20, 3],
  [[33, 33, 10, 20, 31], 61 / 3, 3],
])("readiness of the scores %j", (scores, averageScore, exams) => {
  const [attempt] = fullProgress().attempts;
  expect(readiness(scores.map((score) => ({ ...attempt, score })))).toEqual({
    averageScore,
    exams,
  });
});

test("no readiness without exams", () => {
  expect(readiness([])).toBeNull();
});

test("counts answered questions by id, without those of other states", () => {
  const result = { correct: 1, wrong: 0, streak: 1 };
  const results = { "gen-001": result, "gen-300": result, "be-001": result };
  expect(countAnswered({ state: "be", results })).toBe(3);
  expect(countAnswered({ state: "by", results })).toBe(2);
  expect(countAnswered({ state: null, results })).toBe(2);
});

test("counts the questions on the wrong list, without those of other states", () => {
  const wrong = { correct: 0, wrong: 1, streak: 0 };
  const results = {
    "gen-001": wrong,
    "gen-002": { correct: 2, wrong: 1, streak: 2 }, // left the wrong list
    "gen-003": { correct: 1, wrong: 0, streak: 1 },
    "be-001": wrong,
    "by-001": wrong,
  };
  expect(countWrong({ state: "be", results: { ...results, "be-002": wrong } })).toBe(3);
  expect(countWrong({ state: "by", results })).toBe(2);
  expect(countWrong({ state: null, results })).toBe(1);
  expect(countWrong({ state: "be", results: {} })).toBe(0);
});

test.each([
  [0, 0, null],
  [0, 5, 0],
  [2, 1, 66],
  [299, 1, 99], // not 100
  [5, 0, 100],
])("accuracy of %i correct and %i wrong answers", (correct, wrong, percent) => {
  expect(accuracyPercent(correct, wrong)).toBe(percent);
});
